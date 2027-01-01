package api

import (
	"errors"
	"net/http"
	"net/mail"
	"strconv"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

const (
	cookieName = "worldguard_session"
	// cookiePath keeps the cookie away from every other route.
	cookiePath      = "/api/auth"
	accessLifetime  = 15 * time.Minute
	sessionLifetime = 30 * 24 * time.Hour
	minName         = 3
	maxName         = 20
	maxEmail        = 254
)

var (
	errEmail      = failure{http.StatusBadRequest, "email", "Type a valid email address."}
	errName       = failure{http.StatusBadRequest, "name", "The name needs 3 to 20 letters or numbers."}
	errPassword   = failure{http.StatusBadRequest, "password", "The password needs 8 to 72 characters."}
	errEmailTaken = failure{http.StatusConflict, "email_taken", "This email already has an account."}
	errNameTaken  = failure{http.StatusConflict, "name_taken", "Another player has this name."}
	errLogin      = failure{http.StatusUnauthorized, "wrong_login", "The email or the password is wrong."}
	errTooMany    = failure{http.StatusTooManyRequests, "too_many", "Too many tries. Wait 15 minutes and try again."}
	errSession    = failure{http.StatusUnauthorized, "no_session", "Please sign in."}
)

type credentials struct {
	Email    string `json:"email"`
	Name     string `json:"name"`
	Password string `json:"password"`
}

// accountView is what the owner of an account sees of it.
type accountView struct {
	ID        uint      `json:"id"`
	Email     string    `json:"email"`
	Name      string    `json:"name"`
	CreatedAt time.Time `json:"createdAt"`
}

func viewAccount(account models.Account) accountView {
	return accountView{account.ID, account.Email, account.Name, account.CreatedAt}
}

func readEmail(text string) (string, error) {
	email := strings.ToLower(strings.TrimSpace(text))
	address, err := mail.ParseAddress(email)
	if err != nil || address.Address != email || len(email) > maxEmail {
		return "", errEmail
	}
	if _, domain, _ := strings.Cut(email, "@"); !strings.Contains(domain, ".") {
		return "", errEmail
	}
	return email, nil
}

func readName(text string) (string, error) {
	name := game.CleanName(text)
	if length := utf8.RuneCountInString(name); length < minName || length > maxName {
		return "", errName
	}
	for _, letter := range name {
		// Marks are part of the letters of many languages, such as Bangla.
		if !unicode.In(letter, unicode.L, unicode.N, unicode.M) && !strings.ContainsRune(" _-", letter) {
			return "", errName
		}
	}
	return name, nil
}

// register creates an account with a new player and signs it in.
func (s *Server) register(c *gin.Context) {
	body, ok := read[credentials](c)
	if !ok {
		return
	}
	email, emailErr := readEmail(body.Email)
	name, nameErr := readName(body.Name)
	if err := errors.Join(emailErr, nameErr); err != nil {
		s.failWith(c, err)
		return
	}
	if !s.registrations.Allow(c.ClientIP()) {
		s.failWith(c, errTooMany)
		return
	}
	hash, err := auth.HashPassword(body.Password)
	if errors.Is(err, auth.ErrPassword) {
		err = errPassword
	}
	if err != nil {
		s.failWith(c, err)
		return
	}

	account := models.Account{Email: email, Name: name, NameKey: strings.ToLower(name), PasswordHash: hash}
	err = s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
		if err := tx.Create(&account).Error; err != nil {
			return err
		}
		player := game.NewPlayer(account.ID)
		return tx.Create(&player).Error
	})
	if errors.Is(err, gorm.ErrDuplicatedKey) {
		err = s.findTaken(c, email)
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	s.signIn(c, account, http.StatusCreated)
}

// findTaken tells which part of a new account somebody else already has.
func (s *Server) findTaken(c *gin.Context, email string) error {
	var count int64
	if err := s.db.WithContext(c.Request.Context()).Model(&models.Account{}).Where("email = ?", email).Count(&count).Error; err != nil {
		return err
	}
	if count > 0 {
		return errEmailTaken
	}
	return errNameTaken
}

// login signs somebody in.
func (s *Server) login(c *gin.Context) {
	body, ok := read[credentials](c)
	if !ok {
		return
	}
	email := strings.ToLower(strings.TrimSpace(body.Email))
	key := c.ClientIP() + " " + email
	if len(email) > maxEmail || !s.loginByAddress.Allow(c.ClientIP()) || !s.loginByEmail.Allow(key) {
		s.failWith(c, errTooMany)
		return
	}
	var account models.Account
	err := s.db.WithContext(c.Request.Context()).Where("email = ?", email).Take(&account).Error
	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		s.failWith(c, err)
		return
	}
	// Also without an account, so that both take the same time.
	if !auth.CheckPassword(account.PasswordHash, body.Password) {
		s.failWith(c, errLogin)
		return
	}
	s.loginByEmail.Reset(key)
	// Only now, so that nobody else can find out who is blocked.
	if err := checkBlocked(account); err != nil {
		s.failWith(c, err)
		return
	}
	s.signIn(c, account, http.StatusOK)
}

// signIn starts a new session and answers with an access token.
func (s *Server) signIn(c *gin.Context, account models.Account, status int) {
	token, hash := auth.NewSessionToken()
	now := time.Now().UTC()
	err := s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
		if err := tx.Where("account_id = ? AND expires_at < ?", account.ID, now).Delete(&models.Session{}).Error; err != nil {
			return err
		}
		session := models.Session{AccountID: account.ID, TokenHash: hash, ExpiresAt: now.Add(sessionLifetime)}
		return tx.Create(&session).Error
	})
	if err != nil {
		s.failWith(c, err)
		return
	}
	s.setCookie(c, cookieName, cookiePath, token, sessionLifetime)
	s.answerSignedIn(c, account, status)
}

// answerSignedIn also sends the player, so that the game can start with one request.
func (s *Server) answerSignedIn(c *gin.Context, account models.Account, status int) {
	player, err := s.findPlayer(c, account.ID)
	if err == nil {
		err = s.noteVisit(c, account.ID)
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	access, err := auth.CreateToken(s.config.Secret, strconv.FormatUint(uint64(account.ID), 10), accessLifetime)
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(status, gin.H{"token": access, "account": viewAccount(account), "player": viewPlayer(player)})
}

// noteVisit remembers that an account is here today. The game asks for a new
// token every few minutes while somebody plays, so this is often enough.
func (s *Server) noteVisit(c *gin.Context, id uint) error {
	db := s.db.WithContext(c.Request.Context())
	visit := models.Visit{AccountID: id, Day: dayAgo(0)}
	if err := db.Clauses(clause.OnConflict{DoNothing: true}).Create(&visit).Error; err != nil {
		return err
	}
	return db.Model(&models.Account{ID: id}).UpdateColumn("last_seen_at", time.Now().UTC()).Error
}

// setCookie stores the session where no script can read it. No lifetime deletes it.
func (s *Server) setCookie(c *gin.Context, name, path, token string, lifetime time.Duration) {
	maxAge := int(lifetime.Seconds())
	if maxAge == 0 {
		maxAge = -1
	}
	http.SetCookie(c.Writer, &http.Cookie{
		Name: name, Value: token, Path: path, MaxAge: maxAge,
		HttpOnly: true, Secure: s.config.SecureCookies, SameSite: s.config.SameSite,
	})
}

// findSession finds the session of the cookie.
func (s *Server) findSession(c *gin.Context) (models.Session, error) {
	var session models.Session
	token, err := c.Cookie(cookieName)
	if err != nil || token == "" {
		return session, errSession
	}
	err = s.db.WithContext(c.Request.Context()).
		Where("token_hash = ? AND expires_at > ?", auth.HashSessionToken(token), time.Now().UTC()).
		Take(&session).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		err = errSession
	}
	return session, err
}

// refresh gives a new access token to a browser that is signed in, and keeps
// the session of somebody who plays often.
func (s *Server) refresh(c *gin.Context) {
	session, err := s.findSession(c)
	if err != nil {
		s.failWith(c, err)
		return
	}
	var account models.Account
	if err := s.db.WithContext(c.Request.Context()).Take(&account, session.AccountID).Error; err != nil {
		s.failWith(c, err)
		return
	}
	if err := checkBlocked(account); err != nil {
		s.failWith(c, err)
		return
	}
	expires := time.Now().UTC().Add(sessionLifetime)
	if err := s.db.WithContext(c.Request.Context()).Model(&session).Update("expires_at", expires).Error; err != nil {
		s.failWith(c, err)
		return
	}
	if token, err := c.Cookie(cookieName); err == nil {
		s.setCookie(c, cookieName, cookiePath, token, sessionLifetime)
	}
	s.answerSignedIn(c, account, http.StatusOK)
}

// logout ends the session of this browser. It also works without one.
func (s *Server) logout(c *gin.Context) {
	if token, err := c.Cookie(cookieName); err == nil {
		err = s.db.WithContext(c.Request.Context()).Where("token_hash = ?", auth.HashSessionToken(token)).Delete(&models.Session{}).Error
		if err != nil {
			s.failWith(c, err)
			return
		}
	}
	s.setCookie(c, cookieName, cookiePath, "", 0)
	c.Status(http.StatusNoContent)
}
