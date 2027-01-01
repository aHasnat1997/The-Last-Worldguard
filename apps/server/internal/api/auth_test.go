package api

import (
	"net/http"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"The-Last-Worldguard/internal/models"
)

func TestRegisterAndLogin(t *testing.T) {
	w := newWorld(t)
	first := w.signUp("Nadia")
	got := first.expect(http.StatusOK, "", "GET", "/api/me", nil)
	if account := decode[accountView](t, got); account.Email != "nadia@example.com" || account.Name != "Nadia" {
		t.Fatalf("got %+v", account)
	}

	other := w.newBrowser()
	got = other.expect(http.StatusOK, "", "POST", "/api/auth/login", gin.H{"email": " NADIA@example.com ", "password": testPassword})
	if strings.Contains(string(got.body), "assword") {
		t.Fatalf("the answer has a password: %s", got.body)
	}
	cookie := got.header.Get("Set-Cookie")
	for _, part := range []string{"HttpOnly", "SameSite=Lax", "Path=/api/auth"} {
		if !strings.Contains(cookie, part) {
			t.Errorf("the cookie has no %s: %s", part, cookie)
		}
	}
}

func TestRegisterRefusesBadInput(t *testing.T) {
	w := newWorld(t)
	w.signUp("Nadia")
	b := w.newBrowser()
	for _, test := range []struct {
		code                  string
		status                int
		email, name, password string
	}{
		{"email", 400, "nadia", "Rafi", testPassword},
		{"email", 400, "Rafi <rafi@example.com>", "Rafi", testPassword},
		{"name", 400, "rafi@example.com", " a ", testPassword},
		{"name", 400, "rafi@example.com", "<script>", testPassword},
		{"password", 400, "rafi@example.com", "Rafi", "short"},
		{"password", 400, "rafi@example.com", "Rafi", strings.Repeat("long", 20)},
		{"email_taken", 409, "Nadia@Example.com", "Rafi", testPassword},
		{"name_taken", 409, "rafi@example.com", "NADIA", testPassword},
	} {
		b.expect(test.status, test.code, "POST", "/api/auth/register",
			gin.H{"email": test.email, "name": test.name, "password": test.password})
	}
	b.expect(http.StatusCreated, "", "POST", "/api/auth/register",
		gin.H{"email": "rafi@example.com", "name": "রাফি  হাসান", "password": testPassword})
}

func TestWrongLoginSaysNothingAboutTheAccount(t *testing.T) {
	w := newWorld(t)
	w.signUp("Nadia")
	b := w.newBrowser()
	known := b.expect(401, "wrong_login", "POST", "/api/auth/login", gin.H{"email": "nadia@example.com", "password": "wrong password"})
	unknown := b.expect(401, "wrong_login", "POST", "/api/auth/login", gin.H{"email": "nobody@example.com", "password": "wrong password"})
	if string(known.body) != string(unknown.body) {
		t.Fatal("the answers differ")
	}
}

func TestGuessingIsStopped(t *testing.T) {
	w := newWorld(t)
	w.signUp("Nadia")
	b := w.newBrowser()
	wrong := gin.H{"email": "nadia@example.com", "password": "wrong password"}
	for range 10 {
		b.expect(401, "wrong_login", "POST", "/api/auth/login", wrong)
	}
	b.expect(429, "too_many", "POST", "/api/auth/login", wrong)
}

func TestSession(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	b.token = ""
	b.expect(401, "unauthorized", "GET", "/api/player", nil)
	b.token = decode[struct{ Token string }](t, b.expect(200, "", "POST", "/api/auth/refresh", nil)).Token
	b.expect(200, "", "GET", "/api/player", nil)

	b.expect(204, "", "POST", "/api/auth/logout", nil)
	b.expect(401, "no_session", "POST", "/api/auth/refresh", nil)
}

func TestLogoutEndsTheSessionOnTheServer(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	request, _ := http.NewRequest("POST", w.url+"/api/auth/refresh", nil)
	stolen := b.client.Jar.Cookies(request.URL)
	b.expect(204, "", "POST", "/api/auth/logout", nil)

	thief := w.newBrowser()
	thief.client.Jar.SetCookies(request.URL, stolen)
	thief.expect(401, "no_session", "POST", "/api/auth/refresh", nil)
}

func TestOtherWebsitesAreRefused(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	b.origin = "https://evil.example"
	b.expect(403, "origin", "POST", "/api/auth/logout", nil)
	if got := b.send("GET", "/api/me", nil); got.header.Get("Access-Control-Allow-Origin") != "" {
		t.Fatal("another website may read answers")
	}
}

func TestPasswordChangeSignsOutOtherBrowsers(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	other := w.newBrowser()
	other.expect(200, "", "POST", "/api/auth/login", gin.H{"email": "nadia@example.com", "password": testPassword})

	b.expect(403, "wrong_password", "PUT", "/api/me/password", gin.H{"current": "wrong password", "next": "a better one"})
	b.expect(400, "password", "PUT", "/api/me/password", gin.H{"current": testPassword, "next": "short"})
	b.expect(200, "", "PUT", "/api/me/password", gin.H{"current": testPassword, "next": "a better one"})

	b.expect(200, "", "POST", "/api/auth/refresh", nil)
	other.expect(401, "no_session", "POST", "/api/auth/refresh", nil)
	other.expect(401, "wrong_login", "POST", "/api/auth/login", gin.H{"email": "nadia@example.com", "password": testPassword})
}

func TestRename(t *testing.T) {
	w := newWorld(t)
	w.signUp("Rafi")
	b := w.signUp("Nadia")
	b.expect(409, "name_taken", "PATCH", "/api/me", gin.H{"name": "rafi"})
	got := b.expect(200, "", "PATCH", "/api/me", gin.H{"name": "nadia"})
	if name := decode[accountView](t, got).Name; name != "nadia" {
		t.Fatalf("got %q", name)
	}
}

func TestDeleteRemovesEverything(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	b.expect(201, "", "POST", "/api/battles", gin.H{"opponentId": "timir"})
	b.expect(403, "wrong_password", "POST", "/api/me/delete", gin.H{"password": "wrong password"})
	b.expect(204, "", "POST", "/api/me/delete", gin.H{"password": testPassword})
	for _, model := range []any{&models.Account{}, &models.Session{}, &models.Player{}, &models.Battle{}} {
		var count int64
		if err := w.server.db.Model(model).Count(&count).Error; err != nil || count != 0 {
			t.Errorf("%T: %d left, error %v", model, count, err)
		}
	}
	// The access token is still valid for some minutes, but useless.
	b.expect(401, "unauthorized", "GET", "/api/player", nil)
	b.expect(401, "unauthorized", "PATCH", "/api/me", gin.H{"name": "Ghost"})
	w.signUp("Nadia")
}
