package database

import (
	"path/filepath"
	"testing"

	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

func TestOldPlayersGetTheFirstMatchesOnce(t *testing.T) {
	path := filepath.Join(t.TempDir(), "test.db")
	db, err := Open(path)
	if err != nil {
		t.Fatal(err)
	}
	old := game.NewPlayer(1)
	old.Food, old.Medicine, old.Money, old.Coins = 320, 60, 99_999, 86
	old.FoodNeed, old.HealthNeed, old.Wins = 20, 70, 3
	account := models.Account{ID: 1, Email: "nadia@example.com", Name: "Nadia", NameKey: "nadia"}
	if err := db.Create(&account).Error; err != nil {
		t.Fatal(err)
	}
	if err := db.Create(&old).Error; err != nil {
		t.Fatal(err)
	}
	if err := db.Exec("ALTER TABLE players ADD COLUMN health integer NOT NULL DEFAULT 100").Error; err != nil {
		t.Fatal(err)
	}

	read := func() models.Player {
		t.Helper()
		if err := Close(db); err != nil {
			t.Fatal(err)
		}
		if db, err = Open(path); err != nil {
			t.Fatal(err)
		}
		var player models.Player
		if err := db.Take(&player, 1).Error; err != nil {
			t.Fatal(err)
		}
		return player
	}
	start, got := game.NewPlayer(1), read()
	if got.Food != start.Food || got.Money != 99_999 || got.Coins != 86 || got.FoodNeed != 100 || got.Wins != 3 {
		t.Fatalf("got %+v", got)
	}
	if db.Migrator().HasColumn(&models.Player{}, oldHealth) {
		t.Fatal("the old column is still there")
	}
	got.Food = 7
	if err := db.Save(&got).Error; err != nil {
		t.Fatal(err)
	}
	if again := read(); again.Food != 7 {
		t.Fatalf("given twice: %d food", again.Food)
	}
	if err := Close(db); err != nil {
		t.Fatal(err)
	}
}
