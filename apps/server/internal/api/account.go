package api

import (
	"errors"
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/models"
)

var errWrongPassword = failure{http.StatusForbidden, "wrong_password", "The password is wrong."}

func (s *Server) findAccount(c *gin.Context) (models.Account, error) {
	var account models.Account
	err := s.db.WithContext(c.Request.Context()).Take(&account, "id = ?", accountID(c)).Error
	return account, err
}

func (s *Server) getAccount(c *gin.Context) {
	account, err := s.findAccount(c)
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, viewAccount(account))
}

// renameAccount changes the name other players see.
func (s *Server) renameAccount(c *gin.Context) {
	body, ok := read[struct {
		Name string `json:"name"`
	}](c)
	if !ok {
		return
	}
	name, err := readName(body.Name)
	if err != nil {
		s.failWith(c, err)
		return
	}
	account, err := s.findAccount(c)
	if err != nil {
		s.failWith(c, err)
		return
	}
	err = s.db.WithContext(c.Request.Context()).Model(&account).
		Updates(map[string]any{"name": name, "name_key": strings.ToLower(name)}).Error
	if errors.Is(err, gorm.ErrDuplicatedKey) {
		err = errNameTaken
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	account.Name = name
	c.JSON(http.StatusOK, viewAccount(account))
}

// confirm finds the account and makes sure that its owner is asking, for
// changes that somebody at an open computer must not make.
func (s *Server) confirm(c *gin.Context, password string) (models.Account, error) {
	account, err := s.findAccount(c)
	if err != nil {
		return account, err
	}
	key := strconv.FormatUint(uint64(account.ID), 10)
	if !s.passwordChecks.Allow(key) {
		return account, errTooMany
	}
	if !auth.CheckPassword(account.PasswordHash, password) {
		return account, errWrongPassword
	}
	s.passwordChecks.Reset(key)
	return account, nil
}

// changePassword also signs out every other browser, which may be somebody
// else's, and starts a new session for this one.
func (s *Server) changePassword(c *gin.Context) {
	body, ok := read[struct {
		Current string `json:"current"`
		Next    string `json:"next"`
	}](c)
	if !ok {
		return
	}
	account, err := s.confirm(c, body.Current)
	if err != nil {
		s.failWith(c, err)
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
		if err := tx.Model(&account).Update("password_hash", hash).Error; err != nil {
			return err
		}
		return tx.Where("account_id = ?", account.ID).Delete(&models.Session{}).Error
	})
	if err != nil {
		s.failWith(c, err)
		return
	}
	s.signIn(c, account, http.StatusOK)
}

// deleteAccount removes the account and everything that belongs to it.
func (s *Server) deleteAccount(c *gin.Context) {
	body, ok := read[struct {
		Password string `json:"password"`
	}](c)
	if !ok {
		return
	}
	account, err := s.confirm(c, body.Password)
	if err == nil {
		// The database deletes the rows of the other tables along with it.
		err = s.db.WithContext(c.Request.Context()).Delete(&account).Error
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	s.setCookie(c, cookieName, cookiePath, "", 0)
	c.Status(http.StatusNoContent)
}
