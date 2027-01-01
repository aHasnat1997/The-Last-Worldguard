package auth

import (
	"crypto/aes"
	"crypto/cipher"
	"crypto/hkdf"
	"crypto/sha256"
	"encoding/base64"
	"errors"
)

const keyBytes = 32

// ErrSealed means that a stored secret was sealed with another key.
var ErrSealed = errors.New("the secret cannot be opened")

// DeriveKey makes a key for one purpose out of the secret of the server. What
// one key has signed or sealed is worthless for every other purpose.
func DeriveKey(secret []byte, purpose string) ([]byte, error) {
	return hkdf.Key(sha256.New, secret, nil, purpose, keyBytes)
}

func newSealer(key []byte) (cipher.AEAD, error) {
	block, err := aes.NewCipher(key)
	if err != nil {
		return nil, err
	}
	return cipher.NewGCMWithRandomNonce(block)
}

// Seal encrypts a text for the database, with a key of DeriveKey.
func Seal(key []byte, text string) (string, error) {
	sealer, err := newSealer(key)
	if err != nil {
		return "", err
	}
	return base64.StdEncoding.EncodeToString(sealer.Seal(nil, nil, []byte(text), nil)), nil
}

// Open decrypts what Seal has made.
func Open(key []byte, sealed string) (string, error) {
	sealer, err := newSealer(key)
	if err != nil {
		return "", err
	}
	data, err := base64.StdEncoding.DecodeString(sealed)
	if err != nil {
		return "", ErrSealed
	}
	text, err := sealer.Open(nil, nil, data, nil)
	if err != nil {
		return "", ErrSealed
	}
	return string(text), nil
}
