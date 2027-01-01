package auth

import (
	"errors"
	"testing"
)

func TestSealedTextsOpenOnlyWithTheirKey(t *testing.T) {
	secret := []byte("a secret for tests")
	key, err := DeriveKey(secret, "one")
	if err != nil {
		t.Fatal(err)
	}
	other, err := DeriveKey(secret, "two")
	if err != nil {
		t.Fatal(err)
	}
	sealed, err := Seal(key, "phx_123")
	if err != nil {
		t.Fatal(err)
	}
	if text, err := Open(key, sealed); err != nil || text != "phx_123" {
		t.Fatalf("got %q, %v", text, err)
	}
	if _, err := Open(other, sealed); !errors.Is(err, ErrSealed) {
		t.Fatalf("opened with another key: %v", err)
	}
}
