package database

import (
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

// oldHealth is the column with the wounds of the avatar, which earlier versions
// had. It must go: no new player has a value for it, and it refuses to be empty.
const oldHealth = "health"

// giveFirstMatches upgrades a database from the time when players began with
// little. They get what a new player has now, and keep whatever they have more
// of. The old column is removed in the same step, so this happens only once.
func giveFirstMatches(db *gorm.DB) error {
	if !db.Migrator().HasColumn(&models.Player{}, oldHealth) {
		return nil
	}
	return db.Transaction(func(tx *gorm.DB) error {
		start := game.NewPlayer(0)
		for column, amount := range map[string]int{
			"food": start.Food, "medicine": start.Medicine, "money": start.Money,
			"food_need": start.FoodNeed, "health_need": start.HealthNeed,
		} {
			err := tx.Model(&models.Player{}).Where(column+" < ?", amount).Update(column, amount).Error
			if err != nil {
				return err
			}
		}
		return tx.Exec("ALTER TABLE players DROP COLUMN " + oldHealth).Error
	})
}
