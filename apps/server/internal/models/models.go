// Package models describes the tables of the database.
package models

import "time"

// Account is a person who can sign in. Never send it to a client as it is.
type Account struct {
	ID        uint `gorm:"primaryKey"`
	CreatedAt time.Time
	UpdatedAt time.Time
	// Email is in lower case, so that everybody has only one account.
	Email string `gorm:"size:254;uniqueIndex;not null"`
	// Name is what other players see.
	Name string `gorm:"size:20;not null"`
	// NameKey is the name in lower case. Nobody can take a name that looks the same.
	NameKey      string `gorm:"size:80;uniqueIndex;not null"`
	PasswordHash string `gorm:"size:100;not null"`

	// LastSeenAt is when the account last signed in or continued its session.
	LastSeenAt *time.Time `gorm:"index"`
	// BlockedAt is set while an admin keeps the account from playing.
	BlockedAt *time.Time `gorm:"index"`
	// BlockReason is shown to the player.
	BlockReason string `gorm:"size:200;not null;default:''"`

	Sessions []Session `gorm:"constraint:OnDelete:CASCADE"`
	Battles  []Battle  `gorm:"constraint:OnDelete:CASCADE"`
	Player   *Player   `gorm:"constraint:OnDelete:CASCADE"`
	Visits   []Visit   `gorm:"constraint:OnDelete:CASCADE"`
}

// Session is one browser in which an account is signed in.
type Session struct {
	ID        uint `gorm:"primaryKey"`
	CreatedAt time.Time
	AccountID uint `gorm:"index;not null"`
	// TokenHash is the SHA-256 of the cookie. A stolen database signs nobody in.
	TokenHash string    `gorm:"size:64;uniqueIndex;not null"`
	ExpiresAt time.Time `gorm:"index;not null"`
}

// Player is the progress of an account in the game.
type Player struct {
	AccountID uint `gorm:"primaryKey;autoIncrement:false"`
	UpdatedAt time.Time

	// What the player picked. Empty texts mean that it follows the hero.
	HeroID     string `gorm:"size:20;not null"`
	PlanetName string `gorm:"size:60;not null"`
	Ground     string `gorm:"size:20;not null"`
	PlanetLook string `gorm:"size:20;not null"`

	Food     int `gorm:"not null"`
	Medicine int `gorm:"not null"`
	Money    int `gorm:"not null"`
	Coins    int `gorm:"not null"`

	Level      int `gorm:"not null"`
	Experience int `gorm:"not null"`
	Wins       int `gorm:"not null"`
	Losses     int `gorm:"not null"`

	ShotLevel   int `gorm:"not null"`
	RisingLevel int `gorm:"not null"`
	RushLevel   int `gorm:"not null"`
	SuperLevel  int `gorm:"not null"`

	FoodNeed          int `gorm:"not null"`
	HealthNeed        int `gorm:"not null"`
	CityNeed          int `gorm:"not null"`
	CityLevel         int `gorm:"not null"`
	BattlegroundLevel int `gorm:"not null"`
	FarmLevel         int `gorm:"not null"`
	HospitalLevel     int `gorm:"not null"`
}

// How a battle stands.
const (
	BattleOpen = "open"
	BattleWon  = "won"
	BattleLost = "lost"
)

// Battle is one fight. The stake is taken when it starts.
type Battle struct {
	ID         uint      `gorm:"primaryKey"`
	CreatedAt  time.Time `gorm:"not null"`
	AccountID  uint      `gorm:"index:idx_battle_account_status,priority:1;not null"`
	Status     string    `gorm:"size:10;index:idx_battle_account_status,priority:2;not null"`
	FinishedAt *time.Time

	HeroID        string `gorm:"size:20;not null"`
	OpponentID    string `gorm:"size:20;not null"`
	PlayerLevel   int    `gorm:"not null"`
	OpponentLevel int    `gorm:"not null"`

	// What the player put in, which can be less than what the opponent put in.
	Food     int `gorm:"not null"`
	Medicine int `gorm:"not null"`
	Money    int `gorm:"not null"`
}
