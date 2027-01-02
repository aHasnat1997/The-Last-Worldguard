package ws

import (
	"context"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync/atomic"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"

	"The-Last-Worldguard/internal/cors"
)

const origin = "http://localhost:5173"

// people is a directory in which the token of everybody is their name.
type people struct {
	names []string
	// tired gets everybody who has paid for a fight.
	tired chan uint
	// hungry is who cannot fight, or 0.
	hungry *atomic.Uint64
}

func (p people) find(name string) uint {
	for i, other := range p.names {
		if other == name {
			return uint(i + 1)
		}
	}
	return 0
}

func (p people) Authenticate(token string) (uint, bool) { id := p.find(token); return id, id != 0 }

func (p people) FindByEmail(_ context.Context, email string) (uint, error) {
	return p.find(strings.TrimSuffix(email, "@example.com")), nil
}

func (p people) Describe(_ context.Context, id uint) (Player, error) {
	return Player{Name: p.names[id-1], HeroID: "orun", Level: 1, CanFight: uint(p.hungry.Load()) != id}, nil
}

func (p people) Tire(_ context.Context, id uint) { p.tired <- id }

type arena struct {
	t      *testing.T
	server *Server
	people people
	url    string
}

func newArena(t *testing.T) *arena {
	t.Helper()
	gin.SetMode(gin.TestMode)
	known := people{[]string{"nadia", "rafi", "tania"}, make(chan uint, 10), new(atomic.Uint64)}
	server := NewServer(cors.Parse(origin), known)
	router := gin.New()
	router.GET("/ws", server.Handle)
	running := httptest.NewServer(router)
	t.Cleanup(func() { server.Close(); running.Close() })
	return &arena{t, server, known, "ws" + strings.TrimPrefix(running.URL, "http") + "/ws"}
}

type tab struct {
	t    *testing.T
	conn *websocket.Conn
}

func (a *arena) dial() *tab {
	a.t.Helper()
	conn, _, err := websocket.DefaultDialer.Dial(a.url, http.Header{"Origin": {origin}})
	if err != nil {
		a.t.Fatal(err)
	}
	a.t.Cleanup(func() { _ = conn.Close() })
	return &tab{a.t, conn}
}

func (a *arena) open(name string) *tab {
	a.t.Helper()
	opened := a.dial()
	opened.send(gin.H{"type": "hello", "token": name})
	opened.expect("welcome")
	return opened
}

func (b *tab) send(message gin.H) {
	b.t.Helper()
	if err := b.conn.WriteJSON(message); err != nil {
		b.t.Fatal(err)
	}
}

// expect reads the next message, which must have this type.
func (b *tab) expect(kind string) map[string]any {
	b.t.Helper()
	_ = b.conn.SetReadDeadline(time.Now().Add(3 * time.Second))
	var got map[string]any
	if err := b.conn.ReadJSON(&got); err != nil {
		b.t.Fatalf("want %q: %v", kind, err)
	}
	if got["type"] != kind {
		b.t.Fatalf("want %q, got %v", kind, got)
	}
	return got
}

// sync waits until the server has handled everything sent before.
func (b *tab) sync() {
	b.t.Helper()
	b.send(gin.H{"type": "ping"})
	b.expect("pong")
}

// fight brings two tabs into a running fight.
func fightOf(left, right *tab, email string) {
	left.send(gin.H{"type": "invite", "email": email})
	left.expect("invited")
	id := right.expect("invitation")["id"]
	right.send(gin.H{"type": "accept", "id": id})
	for _, player := range []*tab{left, right} {
		player.expect("invitationEnded")
		player.expect("fight")
		player.send(gin.H{"type": "ready"})
	}
	left.expect("start")
	right.expect("start")
}

func TestStrangersStayOutside(t *testing.T) {
	a := newArena(t)
	_, response, err := websocket.DefaultDialer.Dial(a.url, http.Header{"Origin": {"http://evil.example"}})
	if err == nil || response == nil || response.StatusCode != http.StatusForbidden {
		t.Fatalf("unlisted origin: want 403, got response %v, error %v", response, err)
	}
	stranger := a.dial()
	stranger.send(gin.H{"type": "hello", "token": "nobody"})
	stranger.expect("denied")
	if _, _, err := stranger.conn.ReadMessage(); err == nil {
		t.Fatal("a stranger must be disconnected")
	}
}

func TestInviteAndFight(t *testing.T) {
	a := newArena(t)
	nadia, rafi := a.open("nadia"), a.open("rafi")
	nadia.send(gin.H{"type": "invite", "email": " Rafi@Example.com "})
	nadia.expect("invited")
	received := rafi.expect("invitation")
	if received["from"].(map[string]any)["name"] != "nadia" {
		t.Fatalf("got %v", received)
	}
	rafi.send(gin.H{"type": "accept", "id": received["id"]})
	nadia.expect("invitationEnded")
	rafi.expect("invitationEnded")
	if nadia.expect("fight")["side"] != "left" || rafi.expect("fight")["side"] != "right" {
		t.Fatal("the challenger must be on the left")
	}
	// Nothing starts before both have loaded.
	nadia.send(gin.H{"type": "ready"})
	nadia.sync()
	rafi.send(gin.H{"type": "ready"})
	nadia.expect("start")
	rafi.expect("start")

	nadia.send(gin.H{"type": "steps", "steps": []int{0, 5}, "ahead": -3})
	got := rafi.expect("steps")
	if steps := got["steps"].([]any); len(steps) != 2 || steps[1] != 5.0 || got["ahead"] != -3.0 {
		t.Fatalf("got %v", got)
	}
	nadia.send(gin.H{"type": "steps", "steps": []int{maxInput}})
	nadia.send(gin.H{"type": "finished"})
	nadia.sync()
	rafi.send(gin.H{"type": "finished"})
	rafi.sync()

	// The rematch needs both.
	nadia.send(gin.H{"type": "rematch"})
	rafi.expect("rematch")
	rafi.send(gin.H{"type": "rematch"})
	nadia.expect("rematch")
	nadia.expect("fight")
	rafi.expect("fight")
}

func TestEveryFightTiresBothSidesOnce(t *testing.T) {
	a := newArena(t)
	fightOf(a.open("nadia"), a.open("rafi"), "rafi@example.com")
	if first, second := <-a.people.tired, <-a.people.tired; first != 1 || second != 2 {
		t.Fatalf("got %d and %d", first, second)
	}
	if len(a.people.tired) != 0 {
		t.Fatal("somebody paid twice")
	}
}

func TestHungryPeopleDoNotFight(t *testing.T) {
	a := newArena(t)
	nadia, rafi := a.open("nadia"), a.open("rafi")
	refused := func(player *tab) {
		t.Helper()
		if got := player.expect("refused"); got["code"] != "exhausted" {
			t.Fatalf("got %v", got)
		}
	}
	a.people.hungry.Store(1)
	nadia.send(gin.H{"type": "invite", "email": "rafi@example.com"})
	refused(nadia)

	a.people.hungry.Store(2)
	nadia.send(gin.H{"type": "invite", "email": "rafi@example.com"})
	nadia.expect("invited")
	rafi.send(gin.H{"type": "accept", "id": rafi.expect("invitation")["id"]})
	nadia.expect("invitationEnded")
	rafi.expect("invitationEnded")
	refused(rafi)

	a.people.hungry.Store(0)
	fightOf(nadia, rafi, "rafi@example.com")
	a.people.hungry.Store(1)
	for _, player := range []*tab{nadia, rafi} {
		player.send(gin.H{"type": "finished"})
		player.sync()
	}
	nadia.send(gin.H{"type": "rematch"})
	rafi.expect("rematch")
	rafi.send(gin.H{"type": "rematch"})
	nadia.expect("rematch")
	refused(nadia)
	refused(rafi)
}

func TestInvitationsThatLeadNowhere(t *testing.T) {
	a := newArena(t)
	nadia := a.open("nadia")
	for email, code := range map[string]string{
		"nobody@example.com": "offline", "rafi@example.com": "offline", "nadia@example.com": "self",
	} {
		nadia.send(gin.H{"type": "invite", "email": email})
		if got := nadia.expect("refused"); got["code"] != code {
			t.Fatalf("%s: want %q, got %v", email, code, got)
		}
	}

	rafi, tania := a.open("rafi"), a.open("tania")
	invite := func() any {
		nadia.send(gin.H{"type": "invite", "email": "rafi@example.com"})
		nadia.expect("invited")
		return rafi.expect("invitation")["id"]
	}
	end := func(reason string) {
		t.Helper()
		for _, player := range []*tab{nadia, rafi} {
			if got := player.expect("invitationEnded"); got["reason"] != reason {
				t.Fatalf("want %q, got %v", reason, got)
			}
		}
	}
	id := invite()
	// Somebody else cannot answer it.
	tania.send(gin.H{"type": "decline", "id": id})
	tania.send(gin.H{"type": "accept", "id": id})
	tania.expect("refused")
	rafi.send(gin.H{"type": "decline", "id": id})
	end("declined")
	invite()
	nadia.send(gin.H{"type": "cancel"})
	end("cancelled")

	a.server.hub.mu.Lock()
	a.server.hub.inviteTime = 20 * time.Millisecond
	a.server.hub.mu.Unlock()
	invite()
	end("expired")

	rafi.send(gin.H{"type": "busy", "busy": true})
	rafi.sync()
	nadia.send(gin.H{"type": "invite", "email": "rafi@example.com"})
	if got := nadia.expect("refused"); got["code"] != "busy" {
		t.Fatalf("got %v", got)
	}
}

func TestLeavingLosesTheFight(t *testing.T) {
	a := newArena(t)
	nadia, rafi := a.open("nadia"), a.open("rafi")
	fightOf(nadia, rafi, "rafi@example.com")
	_ = nadia.conn.Close()
	if got := rafi.expect("ended"); got["reason"] != "left" || got["winner"] != "right" {
		t.Fatalf("got %v", got)
	}
	rafi.expect("gone")
}

func TestLeavingAfterTheEndLosesNothing(t *testing.T) {
	a := newArena(t)
	nadia, rafi := a.open("nadia"), a.open("rafi")
	fightOf(nadia, rafi, "rafi@example.com")
	nadia.send(gin.H{"type": "finished"})
	nadia.send(gin.H{"type": "leave"})
	rafi.expect("gone")
	rafi.send(gin.H{"type": "finished"})
	rafi.sync()
	// Both can be challenged again.
	fightOf(rafi, nadia, "nadia@example.com")
}

func TestWhoeverStopsLoses(t *testing.T) {
	a := newArena(t)
	a.server.hub.silenceTime = 50 * time.Millisecond
	nadia, rafi := a.open("nadia"), a.open("rafi")
	fightOf(nadia, rafi, "rafi@example.com")
	nadia.send(gin.H{"type": "steps", "steps": []int{0, 0, 0}})
	rafi.expect("steps")
	if got := rafi.expect("ended"); got["reason"] != "silent" || got["winner"] != "left" {
		t.Fatalf("got %v", got)
	}
	nadia.expect("ended")
}
