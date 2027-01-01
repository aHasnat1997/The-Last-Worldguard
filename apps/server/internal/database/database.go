// Package database opens the database and keeps its tables up to date.
package database

import (
	"strings"
	"time"

	"gorm.io/driver/postgres"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"The-Last-Worldguard/internal/models"
)

// sqliteOptions let requests wait for each other instead of failing, and make
// SQLite respect the links between tables.
const sqliteOptions = "_txlock=immediate&_busy_timeout=5000&_journal_mode=WAL&_foreign_keys=on"

// Open connects to a postgres:// address, or to an SQLite file for development.
func Open(url string) (*gorm.DB, error) {
	config := &gorm.Config{
		// Turns errors of both databases into gorm.ErrDuplicatedKey and others.
		TranslateError: true,
		NowFunc:        func() time.Time { return time.Now().UTC() },
		// "Not found" is a normal answer here, and queries could hold personal data.
		Logger: logger.Discard,
	}

	var dialector gorm.Dialector
	if strings.HasPrefix(url, "postgres") {
		dialector = postgres.Open(url)
	} else {
		dialector = sqlite.Open("file:" + url + "?" + sqliteOptions)
	}
	db, err := gorm.Open(dialector, config)
	if err != nil {
		return nil, err
	}
	err = db.AutoMigrate(
		&models.Account{}, &models.Session{}, &models.Player{}, &models.Battle{}, &models.Visit{},
		&models.Admin{}, &models.AdminSession{}, &models.AuditEntry{}, &models.AnalyticsSettings{},
	)
	if err != nil {
		return nil, err
	}
	return db, giveFirstMatches(db)
}

// Close ends all connections.
func Close(db *gorm.DB) error {
	pool, err := db.DB()
	if err != nil {
		return err
	}
	return pool.Close()
}
