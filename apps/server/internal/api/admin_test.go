package api

import (
	"encoding/json"
	"fmt"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"

	"The-Last-Worldguard/internal/auth"
	"The-Last-Worldguard/internal/database"
)

const adminPassword = "my own password"

type adminAnswer struct {
	Token string
	Admin adminView
}

// signInFirst signs the seeded admin in, who still has the public password.
func (w *world) signInFirst() *browser {
	w.t.Helper()
	if _, err := database.SeedAdmin(w.server.db, database.DefaultAdminEmail, database.DefaultAdminPassword); err != nil {
		w.t.Fatal(err)
	}
	b := w.newBrowser()
	got := b.expect(http.StatusOK, "", "POST", "/api/admin/auth/login", gin.H{
		"email": database.DefaultAdminEmail, "password": database.DefaultAdminPassword,
	})
	b.token = decode[adminAnswer](w.t, got).Token
	return b
}

// newAdmin signs in an admin who can use everything.
func (w *world) newAdmin() *browser {
	w.t.Helper()
	b := w.signInFirst()
	got := b.expect(http.StatusOK, "", "PUT", "/api/admin/password", gin.H{
		"current": database.DefaultAdminPassword, "next": adminPassword,
	})
	b.token = decode[adminAnswer](w.t, got).Token
	return b
}

type playerList struct {
	Items []playerRow
	Total int
}

func (b *browser) players(query string) playerList {
	b.world.t.Helper()
	return decode[playerList](b.world.t, b.expect(http.StatusOK, "", "GET", "/api/admin/players"+query, nil))
}

func TestTheFirstAdminHasToChangeThePassword(t *testing.T) {
	w := newWorld(t)
	first := w.signInFirst()
	first.expect(http.StatusForbidden, "must_change_password", "GET", "/api/admin/players", nil)
	first.expect(http.StatusBadRequest, "same_password", "PUT", "/api/admin/password", gin.H{
		"current": database.DefaultAdminPassword, "next": strings.ToUpper(database.DefaultAdminPassword),
	})
	other := w.signInFirst()

	got := first.expect(http.StatusOK, "", "PUT", "/api/admin/password", gin.H{
		"current": database.DefaultAdminPassword, "next": adminPassword,
	})
	answer := decode[adminAnswer](t, got)
	first.token = answer.Token
	if answer.Admin.MustChangePassword {
		t.Fatal("the password still has to be changed")
	}
	first.expect(http.StatusOK, "", "GET", "/api/admin/players", nil)
	first.expect(http.StatusOK, "", "POST", "/api/admin/auth/refresh", nil)
	// Somebody else who knew the public password is out.
	other.expect(http.StatusUnauthorized, "no_session", "POST", "/api/admin/auth/refresh", nil)
	first.expect(http.StatusNoContent, "", "POST", "/api/admin/auth/logout", nil)
	first.expect(http.StatusUnauthorized, "no_session", "POST", "/api/admin/auth/refresh", nil)
}

func TestPlayersAreNotAdmins(t *testing.T) {
	w := newWorld(t)
	// Both have the lowest id of their table, so only the key tells them apart.
	admin, player := w.newAdmin(), w.signUp("nadia")
	for _, route := range w.adminRoutes() {
		method, path, _ := strings.Cut(route, " ")
		player.expect(http.StatusUnauthorized, "unauthorized", method, path, gin.H{})
		w.newBrowser().expect(http.StatusUnauthorized, "unauthorized", method, path, gin.H{})
	}
	admin.expect(http.StatusUnauthorized, "unauthorized", "GET", "/api/player", nil)
	w.newBrowser().expect(http.StatusUnauthorized, "wrong_login", "POST", "/api/admin/auth/login",
		gin.H{"email": "nadia@example.com", "password": testPassword})
}

// adminRoutes lists every address of the dashboard but those for signing in,
// so that a new one cannot be forgotten.
func (w *world) adminRoutes() []string {
	router, err := w.server.Router(w.server.sockets)
	if err != nil {
		w.t.Fatal(err)
	}
	var routes []string
	for _, route := range router.Routes() {
		if strings.HasPrefix(route.Path, "/api/admin/") && !strings.HasPrefix(route.Path, "/api/admin/auth/") {
			routes = append(routes, route.Method+" "+strings.ReplaceAll(route.Path, ":id", "1"))
		}
	}
	if len(routes) < 10 {
		w.t.Fatalf("only found %v", routes)
	}
	return routes
}

func TestAdminsFindPlayers(t *testing.T) {
	w := newWorld(t)
	admin := w.newAdmin()
	if none := admin.players("?status=online"); none.Total != 0 || none.Items == nil {
		t.Fatalf("got %+v", none)
	}
	w.server.registrations = auth.NewLimiter(pageSize*2, time.Hour)
	for i := range pageSize + 1 {
		w.signUp(fmt.Sprintf("player%02d", i))
	}
	w.signUp("under_score")

	if first := admin.players(""); first.Total != pageSize+2 || len(first.Items) != pageSize || first.Items[0].Name != "under_score" {
		t.Fatalf("got %d of %d", len(first.Items), first.Total)
	}
	if second := admin.players("?page=2"); len(second.Items) != 2 || second.Items[1].Name != "player00" {
		t.Fatalf("got %+v", second)
	}
	if found := admin.players("?search=PLAYER07"); found.Total != 1 || found.Items[0].Email != "player07@example.com" {
		t.Fatalf("got %+v", found)
	}
	// "_" means any letter in SQL, but not here.
	if found := admin.players("?search=r_s"); found.Total != 1 {
		t.Fatalf("got %+v", found)
	}
	for sort := range playerSorts {
		if got := admin.players("?sort=" + sort); len(got.Items) != pageSize {
			t.Fatalf("%s: got %d", sort, len(got.Items))
		}
	}
	admin.expect(http.StatusNotFound, "no_player", "GET", "/api/admin/players/999999", nil)
}

type detail struct {
	Account playerRow
	Player  playerView
	Battles []battleView
	Audit   []auditView
	Devices int
}

func (b *browser) detail(id uint) detail {
	b.world.t.Helper()
	got := b.expect(http.StatusOK, "", "GET", fmt.Sprintf("/api/admin/players/%d", id), nil)
	if strings.Contains(strings.ToLower(string(got.body)), "hash") {
		b.world.t.Fatalf("a secret is in %s", got.body)
	}
	return decode[detail](b.world.t, got)
}

func TestAdminsGiveResources(t *testing.T) {
	w := newWorld(t)
	admin, player := w.newAdmin(), w.signUp("nadia")
	id := admin.players("").Items[0].ID
	path := fmt.Sprintf("/api/admin/players/%d/resources", id)
	before := admin.detail(id).Player.Balance

	admin.expect(http.StatusNoContent, "", "POST", path, gin.H{"money": 5000, "coins": 7, "reason": " Winner  of May "})
	for _, wrong := range []gin.H{{}, {"money": -1, "food": 5}, {"money": maxGrant + 1}} {
		admin.expect(http.StatusBadRequest, "grant", "POST", path, wrong)
	}
	after := decode[playerView](t, player.expect(http.StatusOK, "", "GET", "/api/player", nil)).Balance
	if after.Money != before.Money+5000 || after.Coins != before.Coins+7 || after.Food != before.Food {
		t.Fatalf("from %+v to %+v", before, after)
	}
	audit := admin.detail(id).Audit
	if len(audit) != 1 || audit[0].Detail != "5000 money, 7 coins. Winner of May" || audit[0].AccountName != "nadia" {
		t.Fatalf("got %+v", audit)
	}
	admin.expect(http.StatusNotFound, "no_player", "POST", "/api/admin/players/999999/resources", gin.H{"money": 1})
}

// connect opens the connection of a player's game.
func (b *browser) connect() (*websocket.Conn, string) {
	b.world.t.Helper()
	address := "ws" + strings.TrimPrefix(b.world.url, "http") + "/ws"
	conn, _, err := websocket.DefaultDialer.Dial(address, http.Header{"Origin": {testOrigin}})
	if err != nil {
		b.world.t.Fatal(err)
	}
	b.world.t.Cleanup(func() { _ = conn.Close() })
	_ = conn.SetReadDeadline(time.Now().Add(5 * time.Second))
	if err := conn.WriteJSON(gin.H{"type": "hello", "token": b.token}); err != nil {
		b.world.t.Fatal(err)
	}
	return conn, b.hear(conn).Type
}

type heard struct{ Type, Message string }

func (b *browser) hear(conn *websocket.Conn) heard {
	b.world.t.Helper()
	var message heard
	if err := conn.ReadJSON(&message); err != nil {
		b.world.t.Fatal(err)
	}
	return message
}

func TestBlockedPlayersCannotPlay(t *testing.T) {
	w := newWorld(t)
	admin, player := w.newAdmin(), w.signUp("nadia")
	conn, greeting := player.connect()
	if greeting != "welcome" {
		t.Fatalf("got %q", greeting)
	}
	online := admin.players("?status=online")
	if online.Total != 1 || !online.Items[0].IsOnline {
		t.Fatalf("got %+v", online)
	}
	path := fmt.Sprintf("/api/admin/players/%d/", online.Items[0].ID)

	admin.expect(http.StatusNoContent, "", "POST", path+"resources", gin.H{"food": 1})
	if got := player.hear(conn); got.Type != "playerChanged" {
		t.Fatalf("got %+v", got)
	}
	admin.expect(http.StatusNoContent, "", "POST", path+"block", gin.H{"reason": "Cheating"})
	if got := player.hear(conn); got.Type != "blocked" || !strings.Contains(got.Message, "Cheating") {
		t.Fatalf("got %+v", got)
	}
	if _, _, err := conn.ReadMessage(); err == nil {
		t.Fatal("the connection is still open")
	}
	signIn := gin.H{"email": "nadia@example.com", "password": testPassword}
	player.expect(http.StatusForbidden, "blocked", "GET", "/api/player", nil)
	player.expect(http.StatusForbidden, "blocked", "POST", "/api/battles", gin.H{"opponentId": "timir"})
	player.expect(http.StatusForbidden, "blocked", "POST", "/api/auth/refresh", nil)
	got := w.newBrowser().expect(http.StatusForbidden, "blocked", "POST", "/api/auth/login", signIn)
	if !strings.Contains(string(got.body), "Cheating") {
		t.Fatalf("no reason in %s", got.body)
	}
	// Nobody without the password finds out.
	w.newBrowser().expect(http.StatusUnauthorized, "wrong_login", "POST", "/api/auth/login",
		gin.H{"email": "nadia@example.com", "password": "something else"})
	if _, greeting := player.connect(); greeting != "denied" {
		t.Fatalf("got %q", greeting)
	}
	if blocked := admin.players("?status=blocked"); blocked.Total != 1 || blocked.Items[0].BlockReason != "Cheating" {
		t.Fatalf("got %+v", blocked)
	}

	admin.expect(http.StatusNoContent, "", "POST", path+"unblock", nil)
	player.expect(http.StatusCreated, "", "POST", "/api/battles", gin.H{"opponentId": "timir"})
}

func TestTheDashboardCounts(t *testing.T) {
	w := newWorld(t)
	admin, player := w.newAdmin(), w.signUp("nadia")
	w.signUp("rafi")
	battle := decode[struct{ Battle battleView }](t,
		player.expect(http.StatusCreated, "", "POST", "/api/battles", gin.H{"opponentId": "timir"}))
	player.expect(http.StatusOK, "", "POST", fmt.Sprintf("/api/battles/%d/finish", battle.Battle.ID), gin.H{"outcome": "won"})

	growth := decode[struct {
		Days                           []growthDay
		Registrations, Battles, Active change
		Totals                         map[string]int
	}](t, admin.expect(http.StatusOK, "", "GET", "/api/admin/growth?days=7", nil))
	today := growthDay{Day: dayAgo(0), Registrations: 2, Active: 2, Battles: 1, Wins: 1}
	if len(growth.Days) != 7 || growth.Days[6] != today {
		t.Fatalf("got %+v", growth.Days)
	}
	if growth.Active != (change{Current: 2}) || growth.Registrations.Current != 2 || growth.Totals["weekly"] != 2 {
		t.Fatalf("got %+v", growth)
	}
	live := decode[struct {
		Today   map[string]int
		Minutes []struct{ Requests int }
	}](t, admin.expect(http.StatusOK, "", "GET", "/api/admin/live", nil))
	// Two registrations, the battle and its end. The dashboard itself does not count.
	requests := 0
	for _, minute := range live.Minutes {
		requests += minute.Requests
	}
	if live.Today["battles"] != 1 || requests != 4 {
		t.Fatalf("got %+v and %d requests", live.Today, requests)
	}
	battles := decode[struct{ Items []battleRow }](t, admin.expect(http.StatusOK, "", "GET", "/api/admin/battles?status=won", nil))
	if len(battles.Items) != 1 || battles.Items[0].Name != "nadia" {
		t.Fatalf("got %+v", battles)
	}
}

func TestPostHogIsReadThroughTheServer(t *testing.T) {
	w := newWorld(t)
	const secret = "phx_secret123"
	asked := make(chan string, 100)
	fake := httptest.NewServer(http.HandlerFunc(func(out http.ResponseWriter, in *http.Request) {
		if in.Header.Get("Authorization") != "Bearer "+secret {
			out.WriteHeader(http.StatusForbidden)
			return
		}
		var body struct{ Query struct{ Query string } }
		_ = json.NewDecoder(in.Body).Decode(&body)
		asked <- in.URL.Path
		answer := `{"results":[["/play",12,3]]}`
		if strings.Contains(body.Query.Query, "uniqIf(person_id") {
			answer = `{"results":[[30,20,40,10,500,null]]}`
		}
		_, _ = out.Write([]byte(answer))
	}))
	defer fake.Close()
	w.server.posthogHost = fake.URL
	admin := w.newAdmin()

	admin.expect(http.StatusConflict, "not_connected", "GET", "/api/admin/analytics", nil)
	settings := gin.H{"enabled": true, "region": "eu", "projectKey": "phc_public12345", "projectId": "42", "secretKey": "phx_wrong"}
	admin.expect(http.StatusBadGateway, "posthog", "PUT", "/api/admin/settings/analytics", settings)
	settings["projectKey"] = secret + "4567890"
	admin.expect(http.StatusBadRequest, "project_key", "PUT", "/api/admin/settings/analytics", settings)
	settings["projectKey"], settings["secretKey"] = "phc_public12345", secret
	admin.expect(http.StatusOK, "", "PUT", "/api/admin/settings/analytics", settings)
	delete(settings, "secretKey") // The saved one stays.
	admin.expect(http.StatusOK, "", "PUT", "/api/admin/settings/analytics", settings)

	shown := admin.expect(http.StatusOK, "", "GET", "/api/admin/settings/analytics", nil)
	stored := ""
	if err := w.server.db.Raw("SELECT secret_key FROM analytics_settings").Scan(&stored).Error; err != nil {
		t.Fatal(err)
	}
	if strings.Contains(string(shown.body), secret) || stored == "" || strings.Contains(stored, secret) {
		t.Fatalf("the secret is readable: %s, %s", shown.body, stored)
	}
	public := w.newBrowser().expect(http.StatusOK, "", "GET", "/api/config", nil)
	if want := `{"analytics":{"host":"https://eu.i.posthog.com","key":"phc_public12345"}}`; string(public.body) != want {
		t.Fatalf("got %s", public.body)
	}

	overview := decode[struct {
		Visitors, Pageviews struct{ Current, Previous int }
		Pages               []struct {
			Name     string
			Count    int
			Visitors int
		}
	}](t, admin.expect(http.StatusOK, "", "GET", "/api/admin/analytics?days=7", nil))
	if overview.Visitors.Previous != 20 || overview.Pageviews.Current != 500 || overview.Pages[0].Count != 12 {
		t.Fatalf("got %+v", overview)
	}
	count := len(asked)
	admin.expect(http.StatusOK, "", "GET", "/api/admin/analytics?days=7", nil)
	if len(asked) != count || <-asked != "/api/projects/42/query/" {
		t.Fatal("the answer was not kept, or the address is wrong")
	}
	admin.expect(http.StatusOK, "", "GET", "/api/admin/analytics/live", nil)

	settings["enabled"] = false
	admin.expect(http.StatusOK, "", "PUT", "/api/admin/settings/analytics", settings)
	if got := w.newBrowser().expect(http.StatusOK, "", "GET", "/api/config", nil); string(got.body) != `{"analytics":null}` {
		t.Fatalf("got %s", got.body)
	}
}
