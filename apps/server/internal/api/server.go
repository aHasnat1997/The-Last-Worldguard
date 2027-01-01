// Package api serves the game over HTTP.
package api

import (
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/config"
	"The-Last-Worldguard/internal/cors"
	"The-Last-Worldguard/internal/metrics"
	"The-Last-Worldguard/internal/ws"
)

const (
	// maxBody is far more than any request needs.
	maxBody        = 16 << 10
	preflightHours = "7200"
)

// Server answers all requests.
type Server struct {
	db     *gorm.DB
	config config.Config
	logger *zap.Logger
	// shortestWin is the least time in which a battle can be won.
	shortestWin time.Duration
	startedAt   time.Time
	sockets     *ws.Server
	metrics     *metrics.Recorder
	analytics   memory
	// posthogHost is set by tests. Otherwise it follows from the settings.
	posthogHost string
	// adminSecret signs the tokens of admins, and sealKey hides stored secrets.
	adminSecret []byte
	sealKey     []byte

	// Two counts for signing in: one person guessing, and one computer trying many people.
	loginByEmail   *auth.Limiter
	loginByAddress *auth.Limiter
	registrations  *auth.Limiter
	passwordChecks *auth.Limiter
	adminByEmail   *auth.Limiter
	adminByAddress *auth.Limiter
}

// NewServer prepares a server.
func NewServer(db *gorm.DB, config config.Config, logger *zap.Logger) (*Server, error) {
	adminSecret, adminErr := auth.DeriveKey(config.Secret, "admin tokens")
	sealKey, sealErr := auth.DeriveKey(config.Secret, "stored secrets")
	return &Server{
		startedAt:      time.Now().UTC(),
		metrics:        metrics.NewRecorder(),
		adminSecret:    adminSecret,
		sealKey:        sealKey,
		db:             db,
		config:         config,
		logger:         logger,
		shortestWin:    8 * time.Second,
		loginByEmail:   auth.NewLimiter(10, 15*time.Minute),
		loginByAddress: auth.NewLimiter(100, 15*time.Minute),
		registrations:  auth.NewLimiter(20, time.Hour),
		passwordChecks: auth.NewLimiter(10, 15*time.Minute),
		adminByEmail:   auth.NewLimiter(10, 15*time.Minute),
		adminByAddress: auth.NewLimiter(30, 15*time.Minute),
	}, errors.Join(adminErr, sealErr)
}

// Router lists every address of the server.
func (s *Server) Router(sockets *ws.Server) (*gin.Engine, error) {
	s.sockets = sockets
	r := gin.New()
	r.Use(gin.Recovery())
	if !s.config.IsProduction {
		r.Use(gin.Logger())
	}
	if err := r.SetTrustedProxies(s.config.Proxies); err != nil {
		return nil, err
	}
	r.Use(allowOrigins(s.config.Origins), limitBody)

	r.GET("/health", s.health)
	r.GET("/ws", sockets.Handle)

	s.routeAdmin(r.Group("/api/admin"))

	api := r.Group("/api", s.measure)
	api.GET("/config", s.getConfig)
	api.POST("/auth/register", s.register)
	api.POST("/auth/login", s.login)
	api.POST("/auth/refresh", s.refresh)
	api.POST("/auth/logout", s.logout)

	private := api.Group("", auth.Middleware(s.config.Secret), s.refuseBlocked)
	private.GET("/me", s.getAccount)
	private.PATCH("/me", s.renameAccount)
	private.PUT("/me/password", s.changePassword)
	private.POST("/me/delete", s.deleteAccount)

	private.GET("/player", s.getPlayer)
	private.PATCH("/player", s.choose)
	private.POST("/player/powers/:id/upgrade", s.upgradePower)
	private.POST("/player/planet/:id/improve", s.improvePlanet)

	private.GET("/opponents", s.getOpponents)
	private.GET("/battles", s.getBattles)
	private.POST("/battles", s.startBattle)
	private.POST("/battles/:id/finish", s.finishBattle)
	return r, nil
}

// routeAdmin lists the addresses of the dashboard.
func (s *Server) routeAdmin(api *gin.RouterGroup) {
	api.POST("/auth/login", s.loginAdmin)
	api.POST("/auth/refresh", s.refreshAdmin)
	api.POST("/auth/logout", s.logoutAdmin)

	signedIn := api.Group("", auth.Middleware(s.adminSecret), s.requireAdmin)
	signedIn.PUT("/password", s.changeAdminPassword)

	open := signedIn.Group("", s.requireOwnPassword)
	open.GET("/live", s.getLive)
	open.GET("/growth", s.getGrowth)
	open.GET("/players", s.getPlayers)
	open.GET("/players/:id", s.getPlayerDetail)
	open.POST("/players/:id/resources", s.giveResources)
	open.POST("/players/:id/block", s.blockPlayer)
	open.POST("/players/:id/unblock", s.unblockPlayer)
	open.GET("/battles", s.getAllBattles)
	open.GET("/audit", s.getAudit)
	open.GET("/analytics", s.getAnalytics)
	open.GET("/analytics/live", s.getLiveAnalytics)
	open.GET("/settings/analytics", s.getAnalyticsSettings)
	open.PUT("/settings/analytics", s.saveAnalyticsSettings)
}

// health tells whether the server and its database work.
func (s *Server) health(c *gin.Context) {
	pool, err := s.db.DB()
	if err == nil {
		err = pool.PingContext(c.Request.Context())
	}
	if err != nil {
		c.JSON(http.StatusServiceUnavailable, gin.H{"status": "down"})
		return
	}
	c.JSON(http.StatusOK, gin.H{"status": "ok"})
}

// allowOrigins lets the listed websites use the server. Changes from any other
// website are refused, because the browser would send the session cookie along.
func allowOrigins(origins cors.Origins) gin.HandlerFunc {
	safe := []string{http.MethodGet, http.MethodHead, http.MethodOptions}
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		header := c.Writer.Header()
		header.Add("Vary", "Origin")
		if origins.Allows(origin) {
			header.Set("Access-Control-Allow-Origin", origin)
			header.Set("Access-Control-Allow-Credentials", "true")
			header.Set("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH")
			header.Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
			header.Set("Access-Control-Max-Age", preflightHours)
		} else if origin != "" && !slices.Contains(safe, c.Request.Method) {
			fail(c, http.StatusForbidden, "origin", "This website may not use the server.")
			return
		}
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		// Answers hold personal data, so nobody on the way may keep them.
		header.Set("Cache-Control", "no-store")
		c.Next()
	}
}

func limitBody(c *gin.Context) {
	c.Request.Body = http.MaxBytesReader(c.Writer, c.Request.Body, maxBody)
	c.Next()
}
