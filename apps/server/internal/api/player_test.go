package api

import (
	"fmt"
	"net/http"
	"sync"
	"testing"
	"time"

	"github.com/gin-gonic/gin"
)

type battleAnswer struct {
	Battle battleView
	Player playerView
}

func TestChoices(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	got := b.expect(200, "", "PATCH", "/api/player", gin.H{"heroId": "timir", "planetName": " New   Dhaka ", "ground": "Noctis", "planetLook": nil})
	picked := decode[playerView](t, got).Choices
	if picked.HeroID != "timir" || *picked.PlanetName != "New Dhaka" || *picked.Ground != "Noctis" || picked.PlanetLook != nil {
		t.Fatalf("got %+v", picked)
	}
	for _, wrong := range []gin.H{
		{"heroId": "nobody"},
		{"heroId": "orun", "ground": "Earth"},
		{"heroId": "orun", "planetName": "A name that is too long"},
	} {
		b.expect(400, "choices", "PATCH", "/api/player", wrong)
	}
}

func TestSpending(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	view := decode[playerView](t, b.expect(200, "", "POST", "/api/player/powers/shot/upgrade", nil))
	if view.Avatar.Powers[0].Level != 2 || view.Balance.Money != 9910 {
		t.Fatalf("got %+v", view)
	}
	b.expect(409, "not_needed", "POST", "/api/player/planet/food/improve", nil)
	w.set("food_need", 50)
	view = decode[playerView](t, b.expect(200, "", "POST", "/api/player/planet/food/improve", nil))
	if view.Planet.Needs[0].Value != 70 || view.Balance.Food != 2400 {
		t.Fatalf("got %+v", view)
	}
	b.expect(404, "not_found", "POST", "/api/player/powers/farm/upgrade", nil)
}

func TestManyClicksAtOnceCannotSpendTheSameMoney(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	w.set("money", 2450)
	statuses := make([]int, 12)
	var group sync.WaitGroup
	for i := range statuses {
		group.Go(func() { statuses[i] = b.send("POST", "/api/player/planet/city/improve", nil).status })
	}
	group.Wait()
	count := map[int]int{}
	for _, status := range statuses {
		count[status]++
	}
	// 2450 money is enough for four times 500.
	if count[http.StatusOK] != 4 || count[http.StatusConflict] != 8 {
		t.Fatalf("got %v", count)
	}
	if view := decode[playerView](t, b.expect(200, "", "GET", "/api/player", nil)); view.Balance.Money != 450 {
		t.Fatalf("%d money left", view.Balance.Money)
	}
}

func TestBattle(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	b.expect(400, "opponent", "POST", "/api/battles", gin.H{"opponentId": "orun"})
	started := decode[battleAnswer](t, b.expect(201, "", "POST", "/api/battles", gin.H{"opponentId": "timir"}))
	if started.Player.Balance.Money != 9500 || started.Battle.Status != "open" {
		t.Fatalf("got %+v", started)
	}
	finish := fmt.Sprintf("/api/battles/%d/finish", started.Battle.ID)
	b.expect(400, "outcome", "POST", finish, gin.H{"outcome": "open"})

	stranger := w.signUp("Rafi")
	stranger.expect(404, "no_battle", "POST", finish, gin.H{"outcome": "won"})

	// The same result can arrive twice, but it is only paid once.
	var group sync.WaitGroup
	for range 5 {
		group.Go(func() { b.send("POST", finish, gin.H{"outcome": "won"}) })
	}
	group.Wait()
	ended := decode[battleAnswer](t, b.expect(200, "", "POST", finish, gin.H{"outcome": "won"}))
	if ended.Player.Balance.Money != 10500 || ended.Player.Planet.Needs[0].Value != 95 || ended.Player.Record.Wins != 1 || ended.Player.Progress.Experience != 200 {
		t.Fatalf("got %+v", ended.Player)
	}
	b.expect(409, "decided", "POST", finish, gin.H{"outcome": "lost"})
}

func TestLeavingABattleLosesIt(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	first := decode[battleAnswer](t, b.expect(201, "", "POST", "/api/battles", gin.H{"opponentId": "timir"}))
	second := decode[battleAnswer](t, b.expect(201, "", "POST", "/api/battles", gin.H{"opponentId": "chhaya"}))
	if second.Player.Record.Losses != 1 {
		t.Fatalf("got %+v", second.Player.Record)
	}
	b.expect(409, "decided", "POST", fmt.Sprintf("/api/battles/%d/finish", first.Battle.ID), gin.H{"outcome": "won"})
	history := decode[[]battleView](t, b.expect(200, "", "GET", "/api/battles", nil))
	if len(history) != 2 || history[0].Status != "open" || history[1].Status != "lost" {
		t.Fatalf("got %+v", history)
	}
}

func TestHungryPeopleDoNotFight(t *testing.T) {
	w := newWorld(t)
	b := w.signUp("Nadia")
	w.set("food_need", 25)
	b.expect(201, "", "POST", "/api/battles", gin.H{"opponentId": "timir"})
	// The next one first ends the battle before, which makes the people too hungry.
	b.expect(409, "exhausted", "POST", "/api/battles", gin.H{"opponentId": "timir"})

	w.set("food_need", 20)
	view := decode[playerView](t, b.expect(200, "", "GET", "/api/player", nil))
	if need := view.Planet.Needs[0]; !need.IsLow || need.Value != 20 {
		t.Fatalf("got %+v", need)
	}
	id, _ := w.server.FindByEmail(t.Context(), "nadia@example.com")
	if player, err := w.server.Describe(t.Context(), id); err != nil || player.CanFight {
		t.Fatalf("got %+v, %v", player, err)
	}
	b.expect(200, "", "POST", "/api/player/planet/food/improve", nil)
	w.server.Tire(t.Context(), id)
	view = decode[playerView](t, b.expect(200, "", "GET", "/api/player", nil))
	if got := view.Planet.Needs[0].Value; got != 35 {
		t.Fatalf("food is %d", got)
	}
}

func TestNobodyWinsInASecond(t *testing.T) {
	w := newWorld(t)
	w.server.shortestWin = time.Hour
	b := w.signUp("Nadia")
	started := decode[battleAnswer](t, b.expect(201, "", "POST", "/api/battles", gin.H{"opponentId": "timir"}))
	finish := fmt.Sprintf("/api/battles/%d/finish", started.Battle.ID)
	b.expect(409, "too_fast", "POST", finish, gin.H{"outcome": "won"})
	b.expect(200, "", "POST", finish, gin.H{"outcome": "lost"})
}
