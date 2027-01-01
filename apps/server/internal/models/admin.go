package models

import "time"

// Admin runs the game. Admins are not players: they have their own table,
// sessions and tokens, so no bug in the game can turn a player into one.
type Admin struct {
	ID        uint `gorm:"primaryKey"`
	CreatedAt time.Time
	UpdatedAt time.Time
	// Email is in lower case.
	Email        string `gorm:"size:254;uniqueIndex;not null"`
	PasswordHash string `gorm:"size:100;not null"`
	// MustChangePassword is set while the password is the one everybody can
	// read in the source code. Until it is changed, nothing else works.
	MustChangePassword bool `gorm:"not null"`

	Sessions []AdminSession `gorm:"constraint:OnDelete:CASCADE"`
}

// AdminSession is one browser in which an admin is signed in.
type AdminSession struct {
	ID        uint `gorm:"primaryKey"`
	CreatedAt time.Time
	AdminID   uint      `gorm:"index;not null"`
	TokenHash string    `gorm:"size:64;uniqueIndex;not null"`
	ExpiresAt time.Time `gorm:"index;not null"`
}

// What admins do.
const (
	ActionSignIn    = "sign_in"
	ActionPassword  = "password"
	ActionResources = "resources"
	ActionBlock     = "block"
	ActionUnblock   = "unblock"
	ActionAnalytics = "analytics"
)

// AuditEntry notes what an admin did. It is never changed, and it stays when
// the admin or the account is deleted.
type AuditEntry struct {
	ID         uint      `gorm:"primaryKey"`
	CreatedAt  time.Time `gorm:"index;not null"`
	AdminEmail string    `gorm:"size:254;not null"`
	Action     string    `gorm:"size:20;not null"`
	// AccountID is 0 when it was not about an account.
	AccountID   uint   `gorm:"index;not null"`
	AccountName string `gorm:"size:20;not null"`
	Detail      string `gorm:"size:400;not null"`
}

// Visit notes that an account was there on a day. Growth is counted from it.
type Visit struct {
	AccountID uint `gorm:"primaryKey;autoIncrement:false"`
	// Day is a date in UTC, such as 2027-01-31.
	Day string `gorm:"primaryKey;size:10;index"`
}

// AnalyticsID is the only row of AnalyticsSettings.
const AnalyticsID = 1

// AnalyticsSettings connects the platform with PostHog.
type AnalyticsSettings struct {
	ID        uint `gorm:"primaryKey;autoIncrement:false"`
	UpdatedAt time.Time
	Enabled   bool `gorm:"not null"`
	// Region is where the project is: "us" or "eu".
	Region string `gorm:"size:2;not null"`
	// ProjectKey is public. The game sends its events with it.
	ProjectKey string `gorm:"size:200;not null"`
	ProjectID  string `gorm:"size:20;not null"`
	// SecretKey reads the results. It is encrypted, and no client ever gets it.
	SecretKey string `gorm:"size:1000;not null"`
}
