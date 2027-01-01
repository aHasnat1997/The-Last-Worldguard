package api

import (
	"errors"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/models"
)

const (
	adminCookie     = "worldguard_admin"
	adminCookiePath = "/api/admin/auth"
	// adminSession is how long the dashboard may stay unused. It is short,
	// because an admin can do much more harm than a player.
	adminSession = 12 * time.Hour
	adminKey     = "admin"
)

var (
	errMustChange = failure{http.StatusForbidden, "must_change_password", "Choose your own password first."}
	errSame       = failure{http.StatusBadRequest, "same_password", "Choose a password that is different from the old one."}
)

type adminView struct {
	Email              string `json:"email"`
	MustChangePassword bool   `json:"mustChangePassword"`
}

// admin is who sent the request. Only for routes behind requireAdmin.
func admin(c *gin.Context) models.Admin {
	return c.MustGet(adminKey).(models.Admin)
}

// requireAdmin lets only admins through. Their tokens have their own key, so
// the token of a player is not valid here, and the other way round.
func (s *Server) requireAdmin(c *gin.Context) {
	var found models.Admin
	err := s.db.WithContext(c.Request.Context()).Take(&found, "id = ?", accountID(c)).Error
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.Set(adminKey, found)
	c.Next()
}

// requireOwnPassword keeps the dashboard closed while the password is public.
func (s *Server) requireOwnPassword(c *gin.Context) {
	if admin(c).MustChangePassword {
		s.failWith(c, errMustChange)
		return
	}
	c.Next()
}

func (s *Server) loginAdmin(c *gin.Context) {
	body, ok := read[credentials](c)
	if !ok {
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))
	// Both counts: one computer, and everybody who tries this one address.
	if len(email) > maxEmail || !s.adminByAddress.Allow(c.ClientIP()) || !s.adminByEmail.Allow(c.ClientIP()+" "+email) {
		s.failWith(c, errTooMany)
		return
	}
	var found models.Admin
	err := s.db.WithContext(c.Request.Context()).Where("email = ?", email).Take(&found).Error
	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		s.failWith(c, err)
		return
	}
	if !auth.CheckPassword(found.PasswordHash, body.Password) {
		s.failWith(c, errLogin)
		return
	}
	s.adminByEmail.Reset(c.ClientIP() + " " + email)
	err = s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("expires_at < ?", time.Now().UTC()).Delete(&models.AdminSession{}).Error; err != nil {
			return err
		}
		if err := note(tx, found, models.ActionSignIn, nil, "From "+c.ClientIP()); err != nil {
			return err
		}
		return s.openAdminSession(c, tx, found)
	})
	s.answerAdmin(c, found, err)
}

// openAdminSession also sets the cookie.
func (s *Server) openAdminSession(c *gin.Context, tx *gorm.DB, owner models.Admin) error {
	token, hash := auth.NewSessionToken()
	session := models.AdminSession{AdminID: owner.ID, TokenHash: hash, ExpiresAt: time.Now().UTC().Add(adminSession)}
	if err := tx.Create(&session).Error; err != nil {
		return err
	}
	s.setCookie(c, adminCookie, adminCookiePath, token, adminSession)
	return nil
}

// answerAdmin sends an access token, or the error.
func (s *Server) answerAdmin(c *gin.Context, owner models.Admin, err error) {
	var token string
	if err == nil {
		token, err = auth.CreateToken(s.adminSecret, strconv.FormatUint(uint64(owner.ID), 10), accessLifetime)
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"token": token, "admin": adminView{owner.Email, owner.MustChangePassword}})
}

func (s *Server) refreshAdmin(c *gin.Context) {
	token, err := c.Cookie(adminCookie)
	if err != nil || token == "" {
		s.failWith(c, errSession)
		return
	}
	db := s.db.WithContext(c.Request.Context())
	var session models.AdminSession
	err = db.Where("token_hash = ? AND expires_at > ?", auth.HashSessionToken(token), time.Now().UTC()).Take(&session).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		err = errSession
	}
	var owner models.Admin
	if err == nil {
		err = db.Take(&owner, session.AdminID).Error
	}
	if err == nil {
		err = db.Model(&session).Update("expires_at", time.Now().UTC().Add(adminSession)).Error
	}
	if err == nil {
		s.setCookie(c, adminCookie, adminCookiePath, token, adminSession)
	}
	s.answerAdmin(c, owner, err)
}

func (s *Server) logoutAdmin(c *gin.Context) {
	if token, err := c.Cookie(adminCookie); err == nil {
		err = s.db.WithContext(c.Request.Context()).
			Where("token_hash = ?", auth.HashSessionToken(token)).Delete(&models.AdminSession{}).Error
		if err != nil {
			s.failWith(c, err)
			return
		}
	}
	s.setCookie(c, adminCookie, adminCookiePath, "", 0)
	c.Status(http.StatusNoContent)
}

// changeAdminPassword also signs out every other browser.
func (s *Server) changeAdminPassword(c *gin.Context) {
	body, ok := read[struct {
		Current string `json:"current"`
		Next    string `json:"next"`
	}](c)
	if !ok {
		return
	}
	owner := admin(c)
	key := "admin " + strconv.FormatUint(uint64(owner.ID), 10)
	if !s.passwordChecks.Allow(key) {
		s.failWith(c, errTooMany)
		return
	}
	if !auth.CheckPassword(owner.PasswordHash, body.Current) {
		s.failWith(c, errWrongPassword)
		return
	}
	s.passwordChecks.Reset(key)
	if body.Next == body.Current || strings.EqualFold(body.Next, owner.Email) {
		s.failWith(c, errSame)
		return
	}
	hash, err := auth.HashPassword(body.Next)
	if errors.Is(err, auth.ErrPassword) {
		err = errPassword
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	err = s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
		changes := map[string]any{"password_hash": hash, "must_change_password": false}
		if err := tx.Model(&owner).Updates(changes).Error; err != nil {
			return err
		}
		if err := tx.Where("admin_id = ?", owner.ID).Delete(&models.AdminSession{}).Error; err != nil {
			return err
		}
		if err := note(tx, owner, models.ActionPassword, nil, ""); err != nil {
			return err
		}
		return s.openAdminSession(c, tx, owner)
	})
	owner.MustChangePassword = false
	s.answerAdmin(c, owner, err)
}
