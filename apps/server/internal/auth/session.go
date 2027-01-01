package auth

import (
	"crypto/rand"
	"crypto/sha256"
	"encoding/hex"
)

// NewSessionToken makes the secret of a session cookie, and the hash of it to store.
func NewSessionToken() (token, hash string) {
	token = rand.Text() + rand.Text()
	return token, HashSessionToken(token)
}

// HashSessionToken finds the stored form of a cookie. A plain hash is enough,
// because the token is long and random.
func HashSessionToken(token string) string {
	sum := sha256.Sum256([]byte(token))
	return hex.EncodeToString(sum[:])
}
