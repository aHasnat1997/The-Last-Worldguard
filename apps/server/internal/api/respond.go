package api

import (
	"errors"
	"net/http"
	"strconv"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/game"
)

// failure is an error that the player should read. The game shows the message.
type failure struct {
	status  int
	code    string
	message string
}

func (f failure) Error() string { return f.message }

// fail ends a request with an error. The code never changes, the message can.
func fail(c *gin.Context, status int, code, message string) {
	c.AbortWithStatusJSON(status, gin.H{"error": gin.H{"code": code, "message": message}})
}

// failWith ends a request with the answer that fits an error. Unexpected ones
// go to the log, never to the player.
func (s *Server) failWith(c *gin.Context, err error) {
	var known failure
	switch {
	case errors.As(err, &known):
		fail(c, known.status, known.code, known.message)
	case errors.Is(err, game.ErrCannotAfford):
		fail(c, http.StatusConflict, "cannot_afford", "You cannot afford this.")
	case errors.Is(err, game.ErrExhausted):
		fail(c, http.StatusConflict, "exhausted", "Your people need food or care before the next fight.")
	case errors.Is(err, game.ErrNotNeeded):
		fail(c, http.StatusConflict, "not_needed", "This is not needed right now.")
	case errors.Is(err, game.ErrUnknown):
		fail(c, http.StatusNotFound, "not_found", "There is no such thing.")
	case errors.Is(err, gorm.ErrRecordNotFound):
		// The token is valid but its account has been deleted.
		fail(c, http.StatusUnauthorized, "unauthorized", "Please sign in.")
	default:
		s.logger.Error("Request failed", zap.String("route", c.FullPath()), zap.Error(err))
		fail(c, http.StatusInternalServerError, "server", "The server has a problem. Try again later.")
	}
}

// read reads the body of a request, or ends the request.
func read[T any](c *gin.Context) (T, bool) {
	var body T
	if err := c.ShouldBindJSON(&body); err != nil {
		fail(c, http.StatusBadRequest, "bad_request", "The server did not understand the request.")
		return body, false
	}
	return body, true
}

// accountID is who sent the request. Only for routes behind auth.Middleware.
func accountID(c *gin.Context) uint {
	id, err := strconv.ParseUint(c.GetString(auth.SubjectKey), 10, 0)
	if err != nil {
		return 0 // Nobody has this id.
	}
	return uint(id)
}
