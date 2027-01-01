package game

import "The-Last-Worldguard/internal/models"

const (
	full = 100
	// needGain is how much one delivery improves a need.
	needGain = 20
	// matchTire is how much food and health the people lose in every match.
	matchTire = 5
	// Low is where a need becomes urgent. Below it nobody can fight.
	Low = 25
)

// needCosts are the usual prices of improving a need once.
var needCosts = map[string]Amounts{
	"food":   {Food: 50},
	"health": {Medicine: 15},
	"city":   {Money: 500},
}

// BuildingLevel finds the level of a building of the planet, or nil.
func BuildingLevel(player *models.Player, id string) *int {
	switch id {
	case "battleground":
		return &player.BattlegroundLevel
	case "farm":
		return &player.FarmLevel
	case "hospital":
		return &player.HospitalLevel
	}
	return nil
}

// Need finds how well a need of the planet is met, or nil.
func Need(player *models.Player, id string) *int {
	switch id {
	case "food":
		return &player.FoodNeed
	case "health":
		return &player.HealthNeed
	case "city":
		return &player.CityNeed
	}
	return nil
}

// IsLow reports whether a need keeps the player from fighting. The city only
// grows, so it never does.
func IsLow(player *models.Player, id string) bool {
	return id != "city" && *Need(player, id) < Low
}

// CanFight reports whether the people have enough food and health for a match.
func CanFight(player *models.Player) bool {
	return !IsLow(player, "food") && !IsLow(player, "health")
}

// Tire takes the food and health that a match costs the people.
func Tire(player *models.Player) {
	player.FoodNeed = max(0, player.FoodNeed-matchTire)
	player.HealthNeed = max(0, player.HealthNeed-matchTire)
}

// NeedCost is the price of improving a need once. When a need is low, whatever
// is left is enough: otherwise somebody who has lost everything could neither
// help their people nor fight to earn something, and their account would be over.
func NeedCost(player *models.Player, id string) Amounts {
	cost := needCosts[id]
	if IsLow(player, id) {
		cost.Food = min(cost.Food, player.Food)
		cost.Medicine = min(cost.Medicine, player.Medicine)
	}
	return cost
}

// ImprovePlanet improves a need, or raises a building by one level.
func ImprovePlanet(player *models.Player, id string) error {
	value := Need(player, id)
	if value == nil {
		return raise(player, id, BuildingLevel(player, id))
	}
	if *value >= full {
		return ErrNotNeeded
	}
	if err := pay(player, NeedCost(player, id)); err != nil {
		return err
	}
	*value += needGain
	if id == "city" && *value >= full {
		// The city starts again on the next level.
		*value -= full
		player.CityLevel++
	}
	*value = min(*value, full)
	return nil
}
