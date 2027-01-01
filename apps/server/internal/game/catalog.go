// Package game holds the rules that decide what players own and how they grow.
// It knows nothing about the database or HTTP.
//
// The ids and planets here must be the same as in the game itself, in
// apps/game/src/lib/data.
package game

import (
	"maps"
	"slices"
	"strings"
)

// MaxPlanetName is the longest name of a planet. The game has the same limit.
const MaxPlanetName = 14

// opponentLift is how many levels above the player each hero is as an opponent.
var opponentLift = map[string]int{
	"orun": 1, "gorath": 0, "aurelia": 1, "kallista": -1, "vesper": 2,
	"himani": 1, "kankal": 0, "raktima": 0, "timir": 2, "chhaya": -1,
}

// planets are the places a battleground and the look of a planet can come from.
var planets = []string{
	"Verdara", "Agnis", "Noctis", "Kharun", "Raktis",
	"Himara", "Umbra", "Celestia", "Vajra", "Sanctum",
}

// IsHero reports whether there is such a hero.
func IsHero(id string) bool {
	_, exists := opponentLift[id]
	return exists
}

// IsPlanet reports whether there is such a planet.
func IsPlanet(name string) bool {
	return slices.Contains(planets, name)
}

// CleanName removes spaces that are too many from a name somebody typed.
func CleanName(name string) string {
	return strings.Join(strings.Fields(name), " ")
}

// Opponent is a hero to fight against.
type Opponent struct {
	HeroID string `json:"heroId"`
	Level  int    `json:"level"`
}

// OpponentLevel is how strong a hero is against a player. Opponents grow with
// the player, so there is always one who is a little too strong.
func OpponentLevel(heroID string, playerLevel int) int {
	return max(1, playerLevel+opponentLift[heroID])
}

// Opponents lists every hero with the strength they have against a player.
func Opponents(playerLevel int) []Opponent {
	list := make([]Opponent, 0, len(opponentLift))
	for _, id := range slices.Sorted(maps.Keys(opponentLift)) {
		list = append(list, Opponent{HeroID: id, Level: OpponentLevel(id, playerLevel)})
	}
	return list
}
