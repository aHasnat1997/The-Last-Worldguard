package auth

import (
	"errors"
	"unicode/utf8"

	"golang.org/x/crypto/bcrypt"
)

const (
	// MinPassword is the least number of characters of a password.
	MinPassword = 8
	// maxPasswordBytes is where bcrypt stops reading.
	maxPasswordBytes = 72
)

// PasswordCost is how slow it is to try a password. Tests make it faster.
var PasswordCost = 12

// ErrPassword means that a password is too short or too long.
var ErrPassword = errors.New("the password must have 8 to 72 characters")

// HashPassword turns a new password into something safe to store.
func HashPassword(password string) (string, error) {
	if utf8.RuneCountInString(password) < MinPassword || len(password) > maxPasswordBytes {
		return "", ErrPassword
	}
	hash, err := bcrypt.GenerateFromPassword([]byte(password), PasswordCost)
	return string(hash), err
}

// CheckPassword reports whether a password belongs to a hash. An empty hash
// takes as long as a real one, so nobody can find out which emails have an
// account by measuring the time.
func CheckPassword(hash, password string) bool {
	if hash == "" {
		_, _ = bcrypt.GenerateFromPassword([]byte("nobody"), PasswordCost)
		return false
	}
	return bcrypt.CompareHashAndPassword([]byte(hash), []byte(password)) == nil
}
