package game

import (
	"errors"
	"math"

	"The-Last-Worldguard/internal/models"
)

// Reasons why the rules refuse something.
var (
	ErrCannotAfford = errors.New("cannot afford")
	ErrUnknown      = errors.New("unknown id")
	ErrNotNeeded    = errors.New("not needed")
	// ErrExhausted means that the people need food or care before the next fight.
	ErrExhausted = errors.New("the people are exhausted")
)

const (
	// firstMatches is how many fights a new player can pay for, even if they
	// lose all of them. Everything after that has to be won.
	firstMatches = 20
	// priceGrowth is how much more each level costs than the one before.
	priceGrowth = 1.5
	// Experience for a fight. A loss also teaches something.
	winExperience  = 200
	lossExperience = 60
)

// Amounts is a price, a stake or everything a player owns.
type Amounts struct {
	Food     int `json:"food,omitempty"`
	Medicine int `json:"medicine,omitempty"`
	Money    int `json:"money,omitempty"`
	Coins    int `json:"coins,omitempty"`
}

var (
	// Stake is what the player puts into a battle.
	Stake = Amounts{Food: 120, Medicine: 40, Money: 500}
	// OpponentStake is what the other planet puts in. Winning it is the only
	// way to get coins.
	OpponentStake = Amounts{Food: 120, Medicine: 40, Money: 500, Coins: 2}
)

// basePrices are the prices of raising something from level 1 to level 2.
var basePrices = map[string]Amounts{
	"shot":         {Money: 90},
	"rising":       {Money: 110},
	"rush":         {Money: 130},
	"super":        {Money: 900, Coins: 10},
	"battleground": {Money: 350},
	"farm":         {Money: 230},
	"hospital":     {Money: 270},
}

// NewPlayer is where everybody starts: with the stakes of the first matches,
// and one delivery for each need, because the people get hungry before those
// matches are over.
func NewPlayer(accountID uint) models.Player {
	return models.Player{
		AccountID: accountID,
		HeroID:    "orun",
		Food:      firstMatches*Stake.Food + needCosts["food"].Food,
		Medicine:  firstMatches*Stake.Medicine + needCosts["health"].Medicine,
		Money:     firstMatches * Stake.Money,
		Level:     1,
		ShotLevel: 1, RisingLevel: 1, RushLevel: 1, SuperLevel: 1,
		FoodNeed: full, HealthNeed: full, CityLevel: 1,
		BattlegroundLevel: 1, FarmLevel: 1, HospitalLevel: 1,
	}
}

// PowerLevel finds the level of a power of the avatar, or nil.
func PowerLevel(player *models.Player, id string) *int {
	switch id {
	case "shot":
		return &player.ShotLevel
	case "rising":
		return &player.RisingLevel
	case "rush":
		return &player.RushLevel
	case "super":
		return &player.SuperLevel
	}
	return nil
}

// UpgradeCost is the price of the next level of a power or building.
func UpgradeCost(id string, level int) Amounts {
	cost := basePrices[id]
	cost.Money = int(math.Round(float64(cost.Money) * math.Pow(priceGrowth, float64(level-1))))
	return cost
}

// Goal is the experience needed to leave a level.
func Goal(level int) int { return 300 + 100*level }

// pay takes a price from what the player owns, or nothing at all.
func pay(player *models.Player, cost Amounts) error {
	if player.Food < cost.Food || player.Medicine < cost.Medicine ||
		player.Money < cost.Money || player.Coins < cost.Coins {
		return ErrCannotAfford
	}
	player.Food -= cost.Food
	player.Medicine -= cost.Medicine
	player.Money -= cost.Money
	player.Coins -= cost.Coins
	return nil
}

// raise pays for the next level of something and gives it.
func raise(player *models.Player, id string, level *int) error {
	if level == nil {
		return ErrUnknown
	}
	if err := pay(player, UpgradeCost(id, *level)); err != nil {
		return err
	}
	*level++
	return nil
}

// UpgradePower raises a power of the avatar by one level.
func UpgradePower(player *models.Player, id string) error {
	return raise(player, id, PowerLevel(player, id))
}

// StakeFor is what a player puts into a battle: the usual stake, or whatever
// is left of it. Nobody is ever too poor to fight their way back.
func StakeFor(player *models.Player) Amounts {
	return Amounts{
		Food:     min(Stake.Food, player.Food),
		Medicine: min(Stake.Medicine, player.Medicine),
		Money:    min(Stake.Money, player.Money),
	}
}

// StartBattle takes the stake and describes the battle.
func StartBattle(player *models.Player, opponentID string) (models.Battle, error) {
	if !IsHero(opponentID) || opponentID == player.HeroID {
		return models.Battle{}, ErrUnknown
	}
	if !CanFight(player) {
		return models.Battle{}, ErrExhausted
	}
	stake := StakeFor(player)
	if err := pay(player, stake); err != nil {
		return models.Battle{}, err
	}
	return models.Battle{
		AccountID:     player.AccountID,
		Status:        models.BattleOpen,
		HeroID:        player.HeroID,
		OpponentID:    opponentID,
		PlayerLevel:   player.Level,
		OpponentLevel: OpponentLevel(opponentID, player.Level),
		Food:          stake.Food, Medicine: stake.Medicine, Money: stake.Money,
	}, nil
}

// FinishBattle ends an open battle. The winner takes both stakes, and the
// fight costs the people food and health either way.
func FinishBattle(player *models.Player, battle *models.Battle, hasWon bool) {
	Tire(player)
	experience := lossExperience
	battle.Status = models.BattleLost
	if hasWon {
		experience = winExperience
		battle.Status = models.BattleWon
		player.Food += battle.Food + OpponentStake.Food
		player.Medicine += battle.Medicine + OpponentStake.Medicine
		player.Money += battle.Money + OpponentStake.Money
		player.Coins += OpponentStake.Coins
		player.Wins++
	} else {
		player.Losses++
	}
	player.Experience += experience
	for player.Experience >= Goal(player.Level) {
		player.Experience -= Goal(player.Level)
		player.Level++
	}
}
