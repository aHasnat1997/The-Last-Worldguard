// Command server runs the server of The Last Worldguard.
package main

import (
	"context"
	"errors"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"go.uber.org/zap"

	"The-Last-Worldguard/internal/api"
	"The-Last-Worldguard/internal/config"
	"The-Last-Worldguard/internal/database"
	"The-Last-Worldguard/internal/ws"
)

const shutdownTime = 5 * time.Second

func main() {
	// The file is only for development. Its absence is normal.
	_ = godotenv.Load()
	logger := newLogger()
	defer func() { _ = logger.Sync() }()
	if err := run(logger); err != nil {
		logger.Fatal("The server stopped", zap.Error(err))
	}
}

func newLogger() *zap.Logger {
	create := zap.NewDevelopment
	if os.Getenv("LOG_LEVEL") == "production" {
		create = zap.NewProduction
	}
	return zap.Must(create())
}

// run serves the game until Ctrl+C or SIGTERM.
func run(logger *zap.Logger) error {
	settings, err := config.Load()
	if err != nil {
		return err
	}
	if settings.IsProduction {
		gin.SetMode(gin.ReleaseMode)
	}
	if len(settings.Origins) == 0 {
		logger.Warn("CORS_ORIGIN is not set, so no website can use this server")
	}
	db, err := database.Open(settings.DatabaseURL)
	if err != nil {
		return err
	}
	defer func() { _ = database.Close(db) }()

	isNew, err := database.SeedAdmin(db, settings.AdminEmail, settings.AdminPassword)
	if err != nil {
		return fmt.Errorf("create the first admin: %w", err)
	}
	if isNew {
		logger.Warn("The first admin was created. Sign in to the dashboard now and change the password")
	}

	game, err := api.NewServer(db, settings, logger)
	if err != nil {
		return err
	}
	sockets := ws.NewServer(settings.Origins, game)
	router, err := game.Router(sockets)
	if err != nil {
		return err
	}
	server := &http.Server{
		Addr:              settings.Address,
		Handler:           router,
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       15 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	go game.Watch(ctx)

	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()
	logger.Info("The server is ready", zap.String("address", settings.Address))

	select {
	case err := <-failed:
		return err
	case <-ctx.Done():
	}
	// Shutdown does not close upgraded connections, so close them first.
	sockets.Close()
	shutdownCtx, cancel := context.WithTimeout(context.Background(), shutdownTime)
	defer cancel()
	if err := server.Shutdown(shutdownCtx); err != nil && !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}
