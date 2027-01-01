package api

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"regexp"
	"strings"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/models"
	"The-Last-Worldguard/internal/posthog"
)

const (
	// PostHog allows only so many queries per hour, so answers are kept a while.
	overviewAge = 5 * time.Minute
	liveAge     = time.Minute
	maxSecret   = 200
)

var (
	errNoAnalytics = failure{http.StatusConflict, "not_connected", "PostHog is not connected yet. Connect it in the settings."}
	errRegion      = failure{http.StatusBadRequest, "region", "Choose the region of your PostHog project: US or EU."}
	errProjectKey  = failure{http.StatusBadRequest, "project_key", `The project API key starts with "phc_".`}
	errProjectID   = failure{http.StatusBadRequest, "project_id", "The project ID is a number."}
	errSecretKey   = failure{http.StatusBadRequest, "secret_key", `Type the personal API key. It usually starts with "phx_" and is not the project API key.`}

	projectKeyForm = regexp.MustCompile(`^phc_[A-Za-z0-9_-]{10,190}$`)
	projectIDForm  = regexp.MustCompile(`^[0-9]{1,20}$`)
	secretKeyForm  = regexp.MustCompile(`^ph[a-bd-z]_[A-Za-z0-9_-]+$`)
)

// explain says what PostHog did not like.
func explain(err error) error {
	message := ""
	switch {
	case errors.Is(err, posthog.ErrKey):
		message = `PostHog refuses the personal API key. It needs the permission "Query Read" for this project.`
	case errors.Is(err, posthog.ErrProject):
		message = "PostHog does not know this project. Check the project ID and the region."
	case errors.Is(err, posthog.ErrBusy):
		message = "PostHog allows no more queries right now. Try again in a few minutes."
	case errors.Is(err, posthog.ErrUnreachable):
		message = "PostHog does not answer. Try again later."
	case errors.Is(err, auth.ErrSealed):
		message = "The saved personal API key cannot be read, because JWT_SECRET has changed. Type it again in the settings."
	default:
		return err
	}
	return failure{http.StatusBadGateway, "posthog", message}
}

// memory keeps answers of PostHog for a while.
type memory struct {
	mu      sync.Mutex
	answers map[string]remembered
}

type remembered struct {
	value any
	until time.Time
}

// get returns a kept answer, or asks for a new one. Meanwhile others wait, so
// that several open dashboards do not ask the same thing at once.
func (m *memory) get(key string, age time.Duration, ask func() (any, error)) (any, error) {
	m.mu.Lock()
	defer m.mu.Unlock()
	if found, ok := m.answers[key]; ok && time.Now().Before(found.until) {
		return found.value, nil
	}
	value, err := ask()
	if err != nil {
		return nil, err
	}
	if m.answers == nil {
		m.answers = make(map[string]remembered)
	}
	m.answers[key] = remembered{value, time.Now().Add(age)}
	return value, nil
}

func (m *memory) clear() {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.answers = nil
}

// findAnalytics finds the settings. They are empty until PostHog is connected.
func (s *Server) findAnalytics(ctx context.Context) (models.AnalyticsSettings, error) {
	settings := models.AnalyticsSettings{ID: models.AnalyticsID, Region: "us"}
	err := s.db.WithContext(ctx).Limit(1).Find(&settings, models.AnalyticsID).Error
	return settings, err
}

// getConfig tells the game what it needs to know before anybody signs in.
func (s *Server) getConfig(c *gin.Context) {
	settings, err := s.findAnalytics(c.Request.Context())
	if err != nil {
		s.failWith(c, err)
		return
	}
	if !settings.Enabled {
		c.JSON(http.StatusOK, gin.H{"analytics": nil})
		return
	}
	c.JSON(http.StatusOK, gin.H{"analytics": gin.H{
		"key": settings.ProjectKey, "host": posthog.CaptureHost(settings.Region),
	}})
}

// analyticsView never has the secret key, only whether there is one.
type analyticsView struct {
	Enabled      bool   `json:"enabled"`
	Region       string `json:"region"`
	ProjectKey   string `json:"projectKey"`
	ProjectID    string `json:"projectId"`
	HasSecretKey bool   `json:"hasSecretKey"`
}

func viewAnalytics(settings models.AnalyticsSettings) analyticsView {
	return analyticsView{
		settings.Enabled, settings.Region, settings.ProjectKey, settings.ProjectID, settings.SecretKey != "",
	}
}

func (s *Server) getAnalyticsSettings(c *gin.Context) {
	settings, err := s.findAnalytics(c.Request.Context())
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, viewAnalytics(settings))
}

// saveAnalyticsSettings tries the settings at PostHog first, so that wrong ones
// are never saved. Without a new secret key the old one stays.
func (s *Server) saveAnalyticsSettings(c *gin.Context) {
	body, ok := read[struct {
		Enabled    bool   `json:"enabled"`
		Region     string `json:"region"`
		ProjectKey string `json:"projectKey"`
		ProjectID  string `json:"projectId"`
		SecretKey  string `json:"secretKey"`
	}](c)
	if !ok {
		return
	}
	settings, err := s.findAnalytics(c.Request.Context())
	if err != nil {
		s.failWith(c, err)
		return
	}
	settings.Enabled, settings.Region = body.Enabled, body.Region
	settings.ProjectKey, settings.ProjectID = strings.TrimSpace(body.ProjectKey), strings.TrimSpace(body.ProjectID)
	secret := strings.TrimSpace(body.SecretKey)
	switch {
	case posthog.CaptureHost(settings.Region) == "":
		err = errRegion
	// The game sends this key to everybody, so it must never be the secret one.
	case !projectKeyForm.MatchString(settings.ProjectKey):
		err = errProjectKey
	case !projectIDForm.MatchString(settings.ProjectID):
		err = errProjectID
	case secret == "" && settings.SecretKey == "", secret != "" && !secretKeyForm.MatchString(secret), len(secret) > maxSecret:
		err = errSecretKey
	case secret != "":
		settings.SecretKey, err = auth.Seal(s.sealKey, secret)
	}
	// Switching it off must also work when PostHog does not.
	if err == nil && settings.Enabled {
		var client posthog.Client
		if client, err = s.posthogClient(settings); err == nil {
			err = client.Check(c.Request.Context())
		}
		if err != nil {
			err = explain(err)
		}
	}
	if err == nil {
		err = s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
			if err := tx.Clauses(clause.OnConflict{UpdateAll: true}).Create(&settings).Error; err != nil {
				return err
			}
			detail := fmt.Sprintf("PostHog project %s (%s), enabled: %t", settings.ProjectID, settings.Region, settings.Enabled)
			return note(tx, admin(c), models.ActionAnalytics, nil, detail)
		})
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	s.analytics.clear()
	c.JSON(http.StatusOK, viewAnalytics(settings))
}

func (s *Server) posthogClient(settings models.AnalyticsSettings) (posthog.Client, error) {
	key, err := auth.Open(s.sealKey, settings.SecretKey)
	return posthog.Client{
		Host: s.posthogHost, Region: settings.Region, ProjectID: settings.ProjectID, Key: key,
	}, err
}

// answerAnalytics answers with something from PostHog.
func (s *Server) answerAnalytics(c *gin.Context, key string, age time.Duration, ask func(context.Context, posthog.Client) (any, error)) {
	settings, err := s.findAnalytics(c.Request.Context())
	if err == nil && !settings.Enabled {
		err = errNoAnalytics
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	value, err := s.analytics.get(key, age, func() (any, error) {
		client, err := s.posthogClient(settings)
		if err != nil {
			return nil, err
		}
		return ask(c.Request.Context(), client)
	})
	if err != nil {
		s.failWith(c, explain(err))
		return
	}
	c.JSON(http.StatusOK, value)
}

func (s *Server) getAnalytics(c *gin.Context) {
	days := readDays(c)
	s.answerAnalytics(c, fmt.Sprintf("overview %d", days), overviewAge, func(ctx context.Context, client posthog.Client) (any, error) {
		return client.Overview(ctx, days)
	})
}

func (s *Server) getLiveAnalytics(c *gin.Context) {
	s.answerAnalytics(c, "live", liveAge, func(ctx context.Context, client posthog.Client) (any, error) {
		return client.Live(ctx)
	})
}
