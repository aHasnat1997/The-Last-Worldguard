package api

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"net/http/cookiejar"
	"net/http/httptest"
	"os"
	"path/filepath"
	"testing"

	"github.com/gin-gonic/gin"
	"go.uber.org/zap"
	"golang.org/x/crypto/bcrypt"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/config"
	"The-Last-Worldguard/internal/cors"
	"The-Last-Worldguard/internal/database"
	"The-Last-Worldguard/internal/ws"
)

const (
	testOrigin   = "http://localhost:5173"
	testPassword = "correct horse"
)

func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	auth.PasswordCost = bcrypt.MinCost
	os.Exit(m.Run())
}

// world is a running server with an empty database.
type world struct {
	t      *testing.T
	server *Server
	url    string
}

// newWorld uses SQLite, or the PostgreSQL database in TEST_DATABASE_URL, whose
// tables of the game it empties.
func newWorld(t *testing.T) *world {
	t.Helper()
	url := os.Getenv("TEST_DATABASE_URL")
	if url == "" {
		url = filepath.Join(t.TempDir(), "test.db")
	}
	db, err := database.Open(url)
	if err != nil {
		t.Fatalf("open database: %v", err)
	}
	for _, table := range []string{"accounts", "admins", "audit_entries", "analytics_settings"} {
		if err := db.Exec("DELETE FROM " + table).Error; err != nil {
			t.Fatal(err)
		}
	}
	origins := cors.Parse(testOrigin)
	settings := config.Config{
		Secret: []byte("a secret for tests"), Origins: origins,
		SameSite: http.SameSiteLaxMode, IsProduction: true,
	}
	server, err := NewServer(db, settings, zap.NewNop())
	if err != nil {
		t.Fatal(err)
	}
	server.shortestWin = 0
	router, err := server.Router(ws.NewServer(origins, server))
	if err != nil {
		t.Fatal(err)
	}
	running := httptest.NewServer(router)
	t.Cleanup(func() {
		running.Close()
		_ = database.Close(db)
	})
	return &world{t: t, server: server, url: running.URL}
}

// set changes a number of every player.
func (w *world) set(column string, value int) {
	w.t.Helper()
	if err := w.server.db.Exec("UPDATE players SET "+column+" = ?", value).Error; err != nil {
		w.t.Fatal(err)
	}
}

// browser keeps cookies like a real one.
type browser struct {
	world  *world
	client *http.Client
	token  string
	origin string
}

func (w *world) newBrowser() *browser {
	jar, err := cookiejar.New(nil)
	if err != nil {
		w.t.Fatal(err)
	}
	return &browser{world: w, client: &http.Client{Jar: jar}, origin: testOrigin}
}

type answer struct {
	status int
	header http.Header
	body   []byte
}

func (b *browser) send(method, path string, body any) answer {
	b.world.t.Helper()
	data, err := json.Marshal(body)
	if err != nil {
		b.world.t.Fatal(err)
	}
	request, err := http.NewRequest(method, b.world.url+path, bytes.NewReader(data))
	if err != nil {
		b.world.t.Fatal(err)
	}
	request.Header.Set("Origin", b.origin)
	if b.token != "" {
		request.Header.Set("Authorization", "Bearer "+b.token)
	}
	response, err := b.client.Do(request)
	if err != nil {
		b.world.t.Fatal(err)
	}
	defer response.Body.Close()
	content, err := io.ReadAll(response.Body)
	if err != nil {
		b.world.t.Fatal(err)
	}
	return answer{response.StatusCode, response.Header, content}
}

// expect sends a request and checks the status and, for errors, the code.
func (b *browser) expect(status int, code, method, path string, body any) answer {
	b.world.t.Helper()
	got := b.send(method, path, body)
	var failed struct {
		Error struct{ Code string }
	}
	_ = json.Unmarshal(got.body, &failed)
	if got.status != status || failed.Error.Code != code {
		b.world.t.Fatalf("%s %s: want %d %q, got %d %s", method, path, status, code, got.status, got.body)
	}
	return got
}

func decode[T any](t *testing.T, from answer) T {
	t.Helper()
	var value T
	if err := json.Unmarshal(from.body, &value); err != nil {
		t.Fatalf("%v in %s", err, from.body)
	}
	return value
}

// signUp registers a new person in a new browser.
func (w *world) signUp(name string) *browser {
	w.t.Helper()
	b := w.newBrowser()
	got := b.expect(http.StatusCreated, "", "POST", "/api/auth/register", gin.H{
		"email": fmt.Sprintf("%s@example.com", name), "name": name, "password": testPassword,
	})
	b.token = decode[struct{ Token string }](w.t, got).Token
	return b
}
