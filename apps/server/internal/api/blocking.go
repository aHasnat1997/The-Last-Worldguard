package api

import (
	"net/http"

	"github.com/gin-gonic/gin"

	"The-Last-Worldguard/internal/models"
)

// blockMessage is what a blocked player reads.
func blockMessage(reason string) string {
	message := "This account has been blocked, so you cannot play with it."
	if reason != "" {
		message += " Reason: " + reason
	}
	return message
}

// checkBlocked refuses an account that an admin has blocked.
func checkBlocked(account models.Account) error {
	if account.BlockedAt == nil {
		return nil
	}
	return failure{http.StatusForbidden, "blocked", blockMessage(account.BlockReason)}
}

// refuseBlocked ends every request of a blocked account. Access tokens stay
// valid for a while, so each request has to look.
func (s *Server) refuseBlocked(c *gin.Context) {
	var account models.Account
	err := s.db.WithContext(c.Request.Context()).
		Select("id", "blocked_at", "block_reason").Take(&account, "id = ?", accountID(c)).Error
	if err == nil {
		err = checkBlocked(account)
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.Next()
}
