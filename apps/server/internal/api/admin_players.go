package api

import (
	"errors"
	"fmt"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

const (
	// maxGrant keeps a slip of the finger from making a number that is too long to show.
	maxGrant  = 1_000_000_000
	maxReason = 200
)

var (
	errNoPlayer = failure{http.StatusNotFound, "no_player", "There is no such player."}
	errGrant    = failure{http.StatusBadRequest, "grant", "Give at least one resource, and at most 1,000,000,000 of each."}
	errReason   = failure{http.StatusBadRequest, "reason", "The reason can have up to 200 characters."}
)

// playerSorts are the orders of the list. The id makes each of them definite.
var playerSorts = map[string]string{
	"newest":   "accounts.id DESC",
	"lastSeen": "accounts.last_seen_at IS NULL, accounts.last_seen_at DESC, accounts.id DESC",
	"level":    "players.level DESC, players.experience DESC, accounts.id DESC",
	"money":    "players.money DESC, accounts.id DESC",
	"wins":     "players.wins DESC, accounts.id DESC",
}

// playerRow is a player in the list of the dashboard.
type playerRow struct {
	ID          uint       `json:"id"`
	Name        string     `json:"name"`
	Email       string     `json:"email"`
	CreatedAt   time.Time  `json:"createdAt"`
	LastSeenAt  *time.Time `json:"lastSeenAt"`
	BlockedAt   *time.Time `json:"blockedAt"`
	BlockReason string     `json:"blockReason"`
	HeroID      string     `json:"heroId"`
	Level       int        `json:"level"`
	Wins        int        `json:"wins"`
	Losses      int        `json:"losses"`
	Food        int        `json:"food"`
	Medicine    int        `json:"medicine"`
	Money       int        `json:"money"`
	Coins       int        `json:"coins"`
	IsOnline    bool       `json:"isOnline" gorm:"-"`
}

const playerColumns = "accounts.id, accounts.name, accounts.email, accounts.created_at, accounts.last_seen_at, " +
	"accounts.blocked_at, accounts.block_reason, players.hero_id, players.level, players.wins, players.losses, " +
	"players.food, players.medicine, players.money, players.coins"

// listed finds all players with what the list shows.
func listed(db *gorm.DB) *gorm.DB {
	return db.Table("accounts").Joins("JOIN players ON players.account_id = accounts.id")
}

var escapeLike = strings.NewReplacer(`\`, `\\`, "%", `\%`, "_", `\_`)

// getPlayers lists the players: ?search=, ?status=online|blocked, ?sort=, ?page=.
func (s *Server) getPlayers(c *gin.Context) {
	online := s.sockets.Activity().Players
	query := listed(s.db.WithContext(c.Request.Context()))
	if search := strings.ToLower(strings.TrimSpace(c.Query("search"))); search != "" {
		pattern := "%" + escapeLike.Replace(search) + "%"
		query = query.Where(`(accounts.email LIKE ? ESCAPE '\' OR accounts.name_key LIKE ? ESCAPE '\')`, pattern, pattern)
	}
	switch c.Query("status") {
	case "online":
		// Without anybody, GORM makes this IN (NULL), which finds nobody.
		query = query.Where("accounts.id IN ?", online)
	case "blocked":
		query = query.Where("accounts.blocked_at IS NOT NULL")
	}
	order, ok := playerSorts[c.Query("sort")]
	if !ok {
		order = playerSorts["newest"]
	}

	query = query.Session(&gorm.Session{})
	result := page[playerRow]{Size: pageSize, Items: []playerRow{}}
	err := query.Count(&result.Total).Error
	if err == nil {
		err = query.Select(playerColumns).Order(order).Limit(pageSize).
			Offset((readPage(c) - 1) * pageSize).Scan(&result.Items).Error
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	for i := range result.Items {
		result.Items[i].IsOnline = slices.Contains(online, result.Items[i].ID)
	}
	c.JSON(http.StatusOK, result)
}

// targetID is the account that an admin request is about.
func targetID(c *gin.Context) uint {
	id, err := strconv.ParseUint(c.Param("id"), 10, 63)
	if err != nil {
		return 0 // Nobody has this id.
	}
	return uint(id)
}

// getPlayerDetail tells everything about one player but the password.
func (s *Server) getPlayerDetail(c *gin.Context) {
	id := targetID(c)
	db := s.db.WithContext(c.Request.Context())
	var (
		row     playerRow
		player  models.Player
		battles []models.Battle
		entries []models.AuditEntry
		devices int64
		days    int64
	)
	found := listed(db).Select(playerColumns).Where("accounts.id = ?", id).Scan(&row)
	err := found.Error
	if err == nil && found.RowsAffected == 0 {
		err = errNoPlayer
	}
	for _, step := range []func() error{
		func() error { return db.Take(&player, "account_id = ?", id).Error },
		func() error {
			return db.Where("account_id = ?", id).Order("id DESC").Limit(historyLength).Find(&battles).Error
		},
		func() error {
			return db.Where("account_id = ?", id).Order("id DESC").Limit(pageSize).Find(&entries).Error
		},
		func() error {
			return db.Model(&models.Session{}).
				Where("account_id = ? AND expires_at > ?", id, time.Now().UTC()).Count(&devices).Error
		},
		func() error { return db.Model(&models.Visit{}).Where("account_id = ?", id).Count(&days).Error },
	} {
		if err == nil {
			err = step()
		}
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	row.IsOnline = slices.Contains(s.sockets.Activity().Players, id)
	c.JSON(http.StatusOK, gin.H{
		"account": row, "player": viewPlayer(player), "canFight": game.CanFight(&player),
		"battles": viewBattles(battles), "audit": viewAudit(entries),
		"devices": devices, "activeDays": days,
	})
}

func readReason(text string) (string, error) {
	reason := strings.Join(strings.Fields(text), " ")
	if utf8.RuneCountInString(reason) > maxReason {
		return "", errReason
	}
	return reason, nil
}

// changeAccount changes an account and notes who did it, or does nothing.
func (s *Server) changeAccount(c *gin.Context, action, detail string, change func(tx *gorm.DB, account *models.Account) error) bool {
	err := s.db.WithContext(c.Request.Context()).Transaction(func(tx *gorm.DB) error {
		var account models.Account
		err := tx.Take(&account, "id = ?", targetID(c)).Error
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return errNoPlayer
		}
		if err != nil {
			return err
		}
		if err := change(tx, &account); err != nil {
			return err
		}
		return note(tx, admin(c), action, &account, detail)
	})
	if err != nil {
		s.failWith(c, err)
		return false
	}
	return true
}

// giveResources adds to what a player owns.
func (s *Server) giveResources(c *gin.Context) {
	body, ok := read[struct {
		balance
		Reason string `json:"reason"`
	}](c)
	if !ok {
		return
	}
	reason, err := readReason(body.Reason)
	gifts := []int{body.Food, body.Medicine, body.Money, body.Coins}
	if slices.Min(gifts) < 0 || slices.Max(gifts) > maxGrant || slices.Max(gifts) == 0 {
		err = errGrant
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	var given []string
	for i, name := range []string{"food", "medicine", "money", "coins"} {
		if gifts[i] > 0 {
			given = append(given, fmt.Sprintf("%d %s", gifts[i], name))
		}
	}
	detail := strings.Join(given, ", ")
	if reason != "" {
		detail += ". " + reason
	}
	ok = s.changeAccount(c, models.ActionResources, detail, func(tx *gorm.DB, account *models.Account) error {
		player, err := lockPlayer(tx, account.ID)
		if err != nil {
			return err
		}
		player.Food += body.Food
		player.Medicine += body.Medicine
		player.Money += body.Money
		player.Coins += body.Coins
		return tx.Save(&player).Error
	})
	if ok {
		s.sockets.Refresh(targetID(c))
		c.Status(http.StatusNoContent)
	}
}

// blockPlayer keeps an account from playing, at once. Its sessions stay, so
// that an open game can find out why it has stopped working.
func (s *Server) blockPlayer(c *gin.Context) {
	body, ok := read[struct {
		Reason string `json:"reason"`
	}](c)
	if !ok {
		return
	}
	reason, err := readReason(body.Reason)
	if err != nil {
		s.failWith(c, err)
		return
	}
	ok = s.changeAccount(c, models.ActionBlock, reason, func(tx *gorm.DB, account *models.Account) error {
		return tx.Model(account).Updates(map[string]any{"blocked_at": time.Now().UTC(), "block_reason": reason}).Error
	})
	if ok {
		s.sockets.Block(targetID(c), blockMessage(reason))
		c.Status(http.StatusNoContent)
	}
}

func (s *Server) unblockPlayer(c *gin.Context) {
	ok := s.changeAccount(c, models.ActionUnblock, "", func(tx *gorm.DB, account *models.Account) error {
		return tx.Model(account).Updates(map[string]any{"blocked_at": nil, "block_reason": ""}).Error
	})
	if ok {
		c.Status(http.StatusNoContent)
	}
}

// battleRow is a battle in the list of all players.
type battleRow struct {
	battleView
	AccountID uint   `json:"accountId"`
	Name      string `json:"name"`
}

func (s *Server) getAllBattles(c *gin.Context) {
	db := s.db.WithContext(c.Request.Context())
	query := db.Model(&models.Battle{})
	if status := c.Query("status"); status != "" {
		query = query.Where("status = ?", status)
	}
	query = query.Session(&gorm.Session{})
	result := page[battleRow]{Size: pageSize, Items: []battleRow{}}
	var battles []models.Battle
	err := query.Count(&result.Total).Error
	if err == nil {
		err = query.Order("id DESC").Limit(pageSize).Offset((readPage(c) - 1) * pageSize).Find(&battles).Error
	}
	var owners []models.Account
	if err == nil {
		ids := make([]uint, 0, len(battles))
		for _, battle := range battles {
			ids = append(ids, battle.AccountID)
		}
		err = db.Select("id", "name").Where("id IN ?", ids).Find(&owners).Error
	}
	if err != nil {
		s.failWith(c, err)
		return
	}
	names := make(map[uint]string, len(owners))
	for _, owner := range owners {
		names[owner.ID] = owner.Name
	}
	for _, battle := range battles {
		result.Items = append(result.Items, battleRow{viewBattle(battle), battle.AccountID, names[battle.AccountID]})
	}
	c.JSON(http.StatusOK, result)
}
