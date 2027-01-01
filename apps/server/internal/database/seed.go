package database

import (
	"strings"

	"gorm.io/gorm"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/models"
)

// The first admin, unless the settings name another one. Everybody can read
// this, so the password has to be changed before the dashboard opens.
const (
	DefaultAdminEmail    = "admin@worldguard.com"
	DefaultAdminPassword = "admin@worldguard.com"
)

// SeedAdmin creates the first admin and reports whether it did. When there is
// any admin already, it changes nothing.
func SeedAdmin(db *gorm.DB, email, password string) (bool, error) {
	var count int64
	if err := db.Model(&models.Admin{}).Count(&count).Error; err != nil || count > 0 {
		return false, err
	}
	hash, err := auth.HashPassword(password)
	if err != nil {
		return false, err
	}
	admin := models.Admin{
		Email:              strings.ToLower(strings.TrimSpace(email)),
		PasswordHash:       hash,
		MustChangePassword: password == DefaultAdminPassword,
	}
	return true, db.Create(&admin).Error
}
