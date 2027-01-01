package auth

import (
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

var testSecret = []byte("test-secret")

func createToken(t *testing.T, secret []byte, ttl time.Duration) string {
	t.Helper()
	token, err := CreateToken(secret, "user-1", ttl)
	if err != nil {
		t.Fatalf("create token: %v", err)
	}
	return token
}

func TestValidToken(t *testing.T) {
	claims, err := VerifyToken(testSecret, createToken(t, testSecret, time.Hour))
	if err != nil {
		t.Fatalf("verify: %v", err)
	}
	if claims.Subject != "user-1" {
		t.Fatalf("want subject user-1, got %q", claims.Subject)
	}
}

func TestExpiredToken(t *testing.T) {
	_, err := VerifyToken(testSecret, createToken(t, testSecret, -time.Minute))
	if !errors.Is(err, jwt.ErrTokenExpired) {
		t.Fatalf("want expired error, got %v", err)
	}
}

func TestInvalidToken(t *testing.T) {
	for name, token := range map[string]string{
		"malformed":    "not-a-token",
		"wrong secret": createToken(t, []byte("other-secret"), time.Hour),
	} {
		if _, err := VerifyToken(testSecret, token); err == nil {
			t.Errorf("%s: token was accepted", name)
		}
	}
}

func TestMiddleware(t *testing.T) {
	gin.SetMode(gin.TestMode)
	router := gin.New()
	router.GET("/", Middleware(testSecret), func(c *gin.Context) {
		c.String(http.StatusOK, c.GetString(SubjectKey))
	})

	for header, want := range map[string]int{
		"":                   http.StatusUnauthorized,
		"Bearer not-a-token": http.StatusUnauthorized,
		"Bearer " + createToken(t, testSecret, time.Hour): http.StatusOK,
	} {
		request := httptest.NewRequest(http.MethodGet, "/", nil)
		request.Header.Set("Authorization", header)
		recorder := httptest.NewRecorder()
		router.ServeHTTP(recorder, request)
		if recorder.Code != want {
			t.Errorf("header %q: want %d, got %d", header, want, recorder.Code)
		}
	}
}
