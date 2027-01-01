// Package config reads the settings of the server from the environment.
package config

import (
	"errors"
	"fmt"
	"net/http"
	"os"
	"strings"

	"The-Last-Worldguard/internal/cors"
	"The-Last-Worldguard/internal/database"
)

// minSecret is the length of a secret that cannot be guessed by trying.
const minSecret = 32

// Config holds every setting of the server.
type Config struct {
	Address string
	// DatabaseURL is a postgres:// address, or the path of an SQLite file.
	DatabaseURL string
	// Secret signs the access tokens.
	Secret  []byte
	Origins cors.Origins
	// Proxies are the addresses of reverse proxies whose X-Forwarded-For is
	// believed. Without them, players could invent an address for every login.
	Proxies []string
	// SecureCookies sends the session cookie over HTTPS only.
	SecureCookies bool
	// SameSite is http.SameSiteNoneMode when the game and the server have
	// different sites, such as two different domains.
	SameSite     http.SameSite
	IsProduction bool
	// AdminEmail and AdminPassword are for the first admin. They only count
	// while there is none.
	AdminEmail    string
	AdminPassword string
}

// Load reads the settings and explains what is missing.
func Load() (Config, error) {
	secret := strings.TrimSpace(os.Getenv("JWT_SECRET"))
	if secret == "" {
		return Config{}, errors.New("JWT_SECRET is not set. Generate one with: openssl rand -hex 32")
	}
	if len(secret) < minSecret {
		return Config{}, fmt.Errorf("JWT_SECRET must have at least %d characters", minSecret)
	}

	config := Config{
		Address:       get("HOST", "0.0.0.0") + ":" + get("PORT", "8080"),
		DatabaseURL:   get("DATABASE_URL", "app.db"),
		Secret:        []byte(secret),
		Origins:       cors.Parse(os.Getenv("CORS_ORIGIN")),
		SecureCookies: os.Getenv("COOKIE_SECURE") == "true",
		SameSite:      http.SameSiteLaxMode,
		IsProduction:  os.Getenv("LOG_LEVEL") == "production",
		AdminEmail:    get("ADMIN_EMAIL", database.DefaultAdminEmail),
		AdminPassword: get("ADMIN_PASSWORD", database.DefaultAdminPassword),
	}
	for _, proxy := range strings.Split(os.Getenv("TRUSTED_PROXIES"), ",") {
		if proxy = strings.TrimSpace(proxy); proxy != "" {
			config.Proxies = append(config.Proxies, proxy)
		}
	}
	if os.Getenv("COOKIE_CROSS_SITE") == "true" {
		if len(config.Origins) == 0 {
			return Config{}, errors.New("COOKIE_CROSS_SITE needs CORS_ORIGIN, or any website could act for a player")
		}
		// Browsers only accept such cookies over HTTPS.
		config.SameSite = http.SameSiteNoneMode
		config.SecureCookies = true
	}
	return config, nil
}

// get reads a setting, or returns the fallback when it is empty.
func get(name, fallback string) string {
	if value := strings.TrimSpace(os.Getenv(name)); value != "" {
		return value
	}
	return fallback
}
