package api

import (
	"errors"
	"net/http"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

// historyLength is how many past battles a player can look back on.
const historyLength = 20

var (
	errNoBattle = failure{http.StatusNotFound, "no_battle", "There is no such battle."}
	errDecided  = failure{http.StatusConflict, "decided", "This battle is already decided."}
	errTooFast  = failure{http.StatusConflict, "too_fast", "Nobody wins a battle that fast."}
	errOutcome  = failure{http.StatusBadRequest, "outcome", "A battle is either won or lost."}
	errOpponent = failure{http.StatusBadRequest, "opponent", "You cannot fight this planet."}
)

type battleView struct {
	ID            uint         `json:"id"`
	Status        string       `json:"status"`
	HeroID        string       `json:"heroId"`
	OpponentID    string       `json:"opponentId"`
	PlayerLevel   int          `json:"playerLevel"`
	OpponentLevel int          `json:"opponentLevel"`
	Stake         game.Amounts `json:"stake"`
	OpponentStake game.Amounts `json:"opponentStake"`
	StartedAt     time.Time    `json:"startedAt"`
	FinishedAt    *time.Time   `json:"finishedAt"`
}

func viewBattle(battle models.Battle) battleView {
	return battleView{
		ID: battle.ID, Status: battle.Status,
		HeroID: battle.HeroID, OpponentID: battle.OpponentID,
		PlayerLevel: battle.PlayerLevel, OpponentLevel: battle.OpponentLevel,
		Stake:         game.Amounts{Food: battle.Food, Medicine: battle.Medicine, Money: battle.Money},
		OpponentStake: game.OpponentStake,
		StartedAt:     battle.CreatedAt, FinishedAt: battle.FinishedAt,
	}
}

func viewBattles(battles []models.Battle) []battleView {
	views := make([]battleView, 0, len(battles))
	for _, battle := range battles {
		views = append(views, viewBattle(battle))
	}
	return views
}

// getOpponents tells everything a player needs to know before a battle.
func (s *Server) getOpponents(c *gin.Context) {
	player, err := s.findPlayer(c, accountID(c))
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{
		"level": player.Level, "stake": game.StakeFor(&player), "opponentStake": game.OpponentStake,
		"opponents": game.Opponents(player.Level),
	})
}

func (s *Server) getBattles(c *gin.Context) {
	var battles []models.Battle
	err := s.db.WithContext(c.Request.Context()).Where("account_id = ?", accountID(c)).
		Order("id DESC").Limit(historyLength).Find(&battles).Error
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, viewBattles(battles))
}

// decide ends a battle and saves it. The player is saved by the caller.
func decide(tx *gorm.DB, player *models.Player, battle *models.Battle, hasWon bool) error {
	now := time.Now().UTC()
	battle.FinishedAt = &now
	game.FinishBattle(player, battle, hasWon)
	return tx.Save(battle).Error
}

// startBattle takes the stake. A battle that was never finished counts as
// lost, or players could leave every fight that goes badly.
func (s *Server) startBattle(c *gin.Context) {
	body, ok := read[struct {
		OpponentID string `json:"opponentId"`
	}](c)
	if !ok {
		return
	}
	var battle models.Battle
	view, err := s.changePlayer(c, func(tx *gorm.DB, player *models.Player) error {
		var left []models.Battle
		if err := tx.Where("account_id = ? AND status = ?", player.AccountID, models.BattleOpen).Find(&left).Error; err != nil {
			return err
		}
		for i := range left {
			if err := decide(tx, player, &left[i], false); err != nil {
				return err
			}
		}
		var err error
		battle, err = game.StartBattle(player, body.OpponentID)
		if errors.Is(err, game.ErrUnknown) {
			return errOpponent
		}
		if err != nil {
			return err
		}
		return tx.Create(&battle).Error
	})
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusCreated, gin.H{"battle": viewBattle(battle), "player": view})
}

// finishBattle pays the winner. The fight runs in the browser, so the server
// has to believe who won, but only once per battle and not after a second.
// Sending the same result again is fine, in case the answer got lost.
func (s *Server) finishBattle(c *gin.Context) {
	body, ok := read[struct {
		Outcome string `json:"outcome"`
	}](c)
	if !ok {
		return
	}
	if body.Outcome != models.BattleWon && body.Outcome != models.BattleLost {
		s.failWith(c, errOutcome)
		return
	}
	id, err := strconv.ParseUint(c.Param("id"), 10, 63)
	if err != nil {
		s.failWith(c, errNoBattle)
		return
	}
	var battle models.Battle
	view, err := s.changePlayer(c, func(tx *gorm.DB, player *models.Player) error {
		// The lock on the player also covers their battles.
		found := tx.Where("id = ? AND account_id = ?", id, player.AccountID).Limit(1).Find(&battle)
		if found.Error != nil {
			return found.Error
		}
		switch {
		case found.RowsAffected == 0:
			return errNoBattle
		case battle.Status == body.Outcome:
			return nil
		case battle.Status != models.BattleOpen:
			return errDecided
		case body.Outcome == models.BattleWon && time.Since(battle.CreatedAt) < s.shortestWin:
			return errTooFast
		}
		return decide(tx, player, &battle, body.Outcome == models.BattleWon)
	})
	if err != nil {
		s.failWith(c, err)
		return
	}
	c.JSON(http.StatusOK, gin.H{"battle": viewBattle(battle), "player": view})
}
