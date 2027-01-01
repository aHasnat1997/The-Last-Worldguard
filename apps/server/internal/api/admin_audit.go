package api

import (
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/models"
)

const (
	pageSize = 20
	maxPage  = 100_000
)

// page is one part of a long list.
type page[T any] struct {
	Items []T   `json:"items"`
	Total int64 `json:"total"`
	// Size is how many items a full page has.
	Size int `json:"size"`
}

// readPage finds which part of a list is wanted. The first is 1.
func readPage(c *gin.Context) int {
	number, err := strconv.Atoi(c.Query("page"))
	if err != nil {
		return 1
	}
	return min(max(number, 1), maxPage)
}

type auditView struct {
	ID          uint      `json:"id"`
	Time        time.Time `json:"time"`
	Admin       string    `json:"admin"`
	Action      string    `json:"action"`
	AccountID   uint      `json:"accountId"`
	AccountName string    `json:"accountName"`
	Detail      string    `json:"detail"`
}

func viewAudit(entries []models.AuditEntry) []auditView {
	views := make([]auditView, 0, len(entries))
	for _, entry := range entries {
		views = append(views, auditView{
			entry.ID, entry.CreatedAt, entry.AdminEmail, entry.Action, entry.AccountID, entry.AccountName, entry.Detail,
		})
	}
	return views
}

// note writes down what an admin does, in the same transaction as the change:
// either both happen or nothing.
func note(tx *gorm.DB, by models.Admin, action string, about *models.Account, detail string) error {
	entry := models.AuditEntry{AdminEmail: by.Email, Action: action, Detail: detail}
	if about != nil {
		entry.AccountID, entry.AccountName = about.ID, about.Name
	}
	return tx.Create(&entry).Error
}

func (s *Server) getAudit(c *gin.Context) {
	db := s.db.WithContext(c.Request.Context())
	result := page[auditView]{Size: pageSize}
	var entries []models.AuditEntry
	err := db.Model(&models.AuditEntry{}).Count(&result.Total).Error
	if err == nil {
		err = db.Order("id DESC").Limit(pageSize).Offset((readPage(c) - 1) * pageSize).Find(&entries).Error
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	result.Items = viewAudit(entries)
	c.JSON(http.StatusOK, result)
}
