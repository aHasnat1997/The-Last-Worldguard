package api

import (
	"net/http"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"
	"gorm.io/gorm/clause"

	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

const fullHealth = 100

// choices is what the player picked. Null follows the hero.
type choices struct {
	HeroID     string  `json:"heroId"`
	PlanetName *string `json:"planetName"`
	Ground     *string `json:"ground"`
	PlanetLook *string `json:"planetLook"`
}

// balance always has every resource, also those the player has run out of.
type balance struct {
	Food     int `json:"food"`
	Medicine int `json:"medicine"`
	Money    int `json:"money"`
	Coins    int `json:"coins"`
}

type progress struct {
	Level      int `json:"level"`
	Experience int `json:"experience"`
	Goal       int `json:"goal"`
}

// upgradable is a power or a building with the price of its next level.
type upgradable struct {
	ID    string       `json:"id"`
	Level int          `json:"level"`
	Cost  game.Amounts `json:"cost"`
}

type need struct {
	ID    string       `json:"id"`
	Value int          `json:"value"`
	Level int          `json:"level,omitempty"`
	Cost  game.Amounts `json:"cost"`
}

// playerView is everything the game needs to know about a player. Every change
// answers with all of it, so the game never has to guess.
type playerView struct {
	Choices  choices  `json:"choices"`
	Balance  balance  `json:"balance"`
	Progress progress `json:"progress"`
	Record   struct {
		Wins   int `json:"wins"`
		Losses int `json:"losses"`
	} `json:"record"`
	Avatar struct {
		Health    int          `json:"health"`
		MaxHealth int          `json:"maxHealth"`
		HealCost  game.Amounts `json:"healCost"`
		Powers    []upgradable `json:"powers"`
	} `json:"avatar"`
	Planet struct {
		Needs     []need       `json:"needs"`
		Buildings []upgradable `json:"buildings"`
	} `json:"planet"`
}

func viewPlayer(player models.Player) playerView {
	view := playerView{
		Choices: choices{
			HeroID:     player.HeroID,
			PlanetName: orNil(player.PlanetName),
			Ground:     orNil(player.Ground),
			PlanetLook: orNil(player.PlanetLook),
		},
		Balance:  balance{player.Food, player.Medicine, player.Money, player.Coins},
		Progress: progress{player.Level, player.Experience, game.Goal(player.Level)},
	}
	view.Record.Wins, view.Record.Losses = player.Wins, player.Losses
	view.Avatar.Health = player.Health
	view.Avatar.MaxHealth = fullHealth
	view.Avatar.HealCost = game.HealCost
	for _, id := range []string{"shot", "rising", "rush", "super"} {
		level := *game.PowerLevel(&player, id)
		view.Avatar.Powers = append(view.Avatar.Powers, upgradable{id, level, game.UpgradeCost(id, level)})
	}
	for _, id := range []string{"food", "health", "city"} {
		entry := need{ID: id, Value: *game.Need(&player, id), Cost: game.NeedCost(id)}
		if id == "city" {
			entry.Level = player.CityLevel
		}
		view.Planet.Needs = append(view.Planet.Needs, entry)
	}
	for _, id := range []string{"battleground", "farm", "hospital"} {
		level := *game.BuildingLevel(&player, id)
		view.Planet.Buildings = append(view.Planet.Buildings, upgradable{id, level, game.UpgradeCost(id, level)})
	}
	return view
}

func orNil(text string) *string {
	if text == "" {
		return nil
	}
	return &text
}

// lockPlayer finds a player and lets no other request change them until the
// transaction ends. Two clicks at once can then never pay with the same money.
func lockPlayer(tx *gorm.DB, id uint) (models.Player, error) {
	var player models.Player
	err := tx.Clauses(clause.Locking{Strength: "UPDATE"}).Take(&player, "account_id = ?", id).Error
	return player, err
}

// changePlayer applies a rule to the player and saves the result, or nothing if the rule refuses.
func (s *Server) changePlayer(c *gin.Context, change func(tx *gorm.DB, player *models.Player) error) (playerView, error) {
	var player models.Player
	err := s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
		var err error
		if player, err = lockPlayer(tx, accountID(c)); err != nil {
			return err
		}
		if err = change(tx, &player); err != nil {
			return err
		}
		return tx.Save(&player).Error
	})
	return viewPlayer(player), err
}

// answerChange changes the player and answers with their new state.
func (s *Server) answerChange(c *gin.Context, change func(player *models.Player) error) {
	view, err := s.changePlayer(c, func(_ *gorm.DB, player *models.Player) error { return change(player) })
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, view)
}

func (s *Server) findPlayer(c *gin.Context, id uint) (models.Player, error) {
	var player models.Player
	err := s.db.WithContext(c.Request.Context()).Take(&player, "account_id = ?", id).Error
	return player, err
}

func (s *Server) getPlayer(c *gin.Context) {
	player, err := s.findPlayer(c, accountID(c))
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, viewPlayer(player))
}

// choose saves all choices of the player at once.
func (s *Server) choose(c *gin.Context) {
	body, ok := read[choices](c)
	if !ok {
		return
	}
	text := func(value *string) string {
		if value == nil {
			return ""
		}
		return game.CleanName(*value)
	}
	name, ground, look := text(body.PlanetName), text(body.Ground), text(body.PlanetLook)
	isKnown := game.IsHero(body.HeroID) &&
		(ground == "" || game.IsPlanet(ground)) && (look == "" || game.IsPlanet(look))
	if !isKnown || utf8.RuneCountInString(name) > game.MaxPlanetName {
		fail(c, http.StatusBadRequest, "choices", "These choices are not possible.")
		return
	}
	s.answerChange(c, func(player *models.Player) error {
		player.HeroID, player.PlanetName, player.Ground, player.PlanetLook = body.HeroID, name, ground, look
		return nil
	})
}

func (s *Server) heal(c *gin.Context) { s.answerChange(c, game.Heal) }

func (s *Server) upgradePower(c *gin.Context) {
	s.answerChange(c, func(player *models.Player) error { return game.UpgradePower(player, c.Param("id")) })
}

func (s *Server) improvePlanet(c *gin.Context) {
	s.answerChange(c, func(player *models.Player) error { return game.ImprovePlanet(player, c.Param("id")) })
}
