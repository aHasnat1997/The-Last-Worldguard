package api

import (
	"context"
	"errors"
	"strconv"
	"time"

	"go.uber.org/zap"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
	"The-Last-Worldguard/internal/ws"
)

// Server is also what the connections between players know the accounts from.
var _ ws.Directory = (*Server)(nil)

// checkTime is how long a new connection may wait for the database.
const checkTime = 5 * time.Second

// Authenticate finds the account of an access token. A blocked one gets in
// nowhere. The game then asks for a new token and hears why.
func (s *Server) Authenticate(token string) (uint, bool) {
	claims, err := auth.VerifyToken(s.config.Secret, token)
	if err != nil {
		return 0, false
	}
	id, err := strconv.ParseUint(claims.Subject, 10, 0)
	if err != nil {
		return 0, false
	}
	ctx, cancel := context.WithTimeout(context.Background(), checkTime)
	defer cancel()
	var count int64
	err = s.db.WithContext(ctx).Model(&models.Account{}).
		Where("id = ? AND blocked_at IS NULL", id).Count(&count).Error
	return uint(id), err == nil && count == 1
}

// FindByEmail finds an account, or returns 0.
func (s *Server) FindByEmail(ctx context.Context, email string) (uint, error) {
	var account models.Account
	err := s.db.WithContext(ctx).Select("id").Where("email = ?", email).Take(&account).Error
	if errors.Is(err, gorm.ErrRecordNotFound) {
		return 0, nil
	}
	return account.ID, err
}

// Describe tells what others see of an account.
func (s *Server) Describe(ctx context.Context, id uint) (ws.Player, error) {
	var account models.Account
	if err := s.db.WithContext(ctx).Preload("Player").Take(&account, id).Error; err != nil {
		return ws.Player{}, err
	}
	player := account.Player
	if player == nil {
		return ws.Player{}, gorm.ErrRecordNotFound
	}
	return ws.Player{
		Name: account.Name, HeroID: player.HeroID, PlanetName: player.PlanetName,
		Ground: player.Ground, Level: player.Level, CanFight: game.CanFight(player),
	}, nil
}

// Tire takes the food and health that an online fight costs the people of an account.
func (s *Server) Tire(ctx context.Context, id uint) {
	err := s.db.WithContext(ctx).Transaction(func(tx *gorm.DB) error {
		player, err := lockPlayer(tx, id)
		if err != nil {
			return err
		}
		game.Tire(&player)
		return tx.Save(&player).Error
	})
	// The fight goes on, because the players cannot do anything about it.
	if err != nil {
		s.logger.Error("A fight did not cost anything", zap.Error(err))
	}
}
