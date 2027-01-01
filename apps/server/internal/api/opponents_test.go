package api

import (
	"testing"

	"The-Last-Worldguard/internal/game"
)

func TestOpponentsComeWithTheStakes(t *testing.T) {
	b := newWorld(t).signUp("Nadia")
	got := decode[struct {
		Level                int
		Stake, OpponentStake game.Amounts
		Opponents            []game.Opponent
	}](t, b.expect(200, "", "GET", "/api/opponents", nil))
	if got.Level != 1 || got.Stake != game.Stake || got.OpponentStake != game.OpponentStake || len(got.Opponents) != 10 {
		t.Fatalf("got %+v", got)
	}
}

func TestSigningInSendsThePlayer(t *testing.T) {
	b := newWorld(t).signUp("Nadia")
	got := decode[struct{ Player playerView }](t, b.expect(200, "", "POST", "/api/auth/refresh", nil))
	if got.Player.Choices.HeroID != "orun" || got.Player.Balance.Money != 10000 {
		t.Fatalf("got %+v", got)
	}
}
