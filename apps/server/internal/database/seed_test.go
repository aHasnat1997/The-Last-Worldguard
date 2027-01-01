package database

import (
	"path/filepath"
	"testing"

	"golang.org/x/crypto/bcrypt"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/models"
)

func TestTheFirstAdminIsCreatedOnce(t *testing.T) {
	auth.PasswordCost = bcrypt.MinCost
	db, err := Open(filepath.Join(t.TempDir(), "test.db"))
	if err != nil {
		t.Fatal(err)
	}
	defer func() { _ = Close(db) }()

	created, err := SeedAdmin(db, DefaultAdminEmail, DefaultAdminPassword)
	if err != nil || !created {
		t.Fatalf("created %v, %v", created, err)
	}
	// Also not when the settings name somebody else by now.
	if created, err = SeedAdmin(db, "other@example.com", "another password"); err != nil || created {
		t.Fatalf("created again: %v, %v", created, err)
	}
	var admins []models.Admin
	if err := db.Find(&admins).Error; err != nil {
		t.Fatal(err)
	}
	if len(admins) != 1 || admins[0].Email != DefaultAdminEmail || !admins[0].MustChangePassword {
		t.Fatalf("got %+v", admins)
	}
	if !auth.CheckPassword(admins[0].PasswordHash, DefaultAdminPassword) {
		t.Fatal("the password does not work")
	}
}
