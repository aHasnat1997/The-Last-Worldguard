package game

import (
	"errors"
	"testing"

	"The-Last-Worldguard/internal/models"
)

func TestUpgradeTakesThePriceAndRaisesTheNextOne(t *testing.T) {
	player := NewPlayer(1)
	first := UpgradeCost("farm", 1)
	if err := ImprovePlanet(&player, "farm"); err != nil {
		t.Fatal(err)
	}
	if player.FarmLevel != 2 || player.Money != NewPlayer(1).Money-first.Money {
		t.Fatalf("level %d, money %d", player.FarmLevel, player.Money)
	}
	if next := UpgradeCost("farm", 2); next.Money <= first.Money {
		t.Fatalf("the next level costs %d, not more than %d", next.Money, first.Money)
	}
}

func TestNothingIsTakenWhenThePriceIsTooHigh(t *testing.T) {
	player := NewPlayer(1)
	player.Coins = 0 // The super move also costs coins.
	before := player
	if err := UpgradePower(&player, "super"); !errors.Is(err, ErrCannotAfford) {
		t.Fatalf("got %v", err)
	}
	if player != before {
		t.Fatalf("something changed: %+v", player)
	}
}

func TestRefusesWhatDoesNotExistOrIsNotNeeded(t *testing.T) {
	player := NewPlayer(1)
	if err := UpgradePower(&player, "farm"); !errors.Is(err, ErrUnknown) {
		t.Errorf("a building as a power: %v", err)
	}
	if err := ImprovePlanet(&player, "shot"); !errors.Is(err, ErrUnknown) {
		t.Errorf("a power as a building: %v", err)
	}
	if err := ImprovePlanet(&player, "food"); !errors.Is(err, ErrNotNeeded) {
		t.Errorf("feeding people who are full: %v", err)
	}
}

func TestFullCityGrows(t *testing.T) {
	player := NewPlayer(1)
	player.CityNeed = 90
	if err := ImprovePlanet(&player, "city"); err != nil {
		t.Fatal(err)
	}
	if player.CityLevel != 2 || player.CityNeed != 10 {
		t.Fatalf("level %d, need %d", player.CityLevel, player.CityNeed)
	}
}

func TestBattle(t *testing.T) {
	player := NewPlayer(1)
	battle, err := StartBattle(&player, "timir")
	if err != nil {
		t.Fatal(err)
	}
	if player.Money != 9500 || battle.OpponentLevel != 3 {
		t.Fatalf("money %d, opponent level %d", player.Money, battle.OpponentLevel)
	}
	FinishBattle(&player, &battle, true)
	if player.Money != 10500 || player.Food != 2570 || player.Coins != 2 || player.Wins != 1 || battle.Status != models.BattleWon {
		t.Fatalf("after a win: %+v", player)
	}
	battle, _ = StartBattle(&player, "timir")
	FinishBattle(&player, &battle, false)
	battle, _ = StartBattle(&player, "timir")
	FinishBattle(&player, &battle, true)
	// 200 + 60 + 200 is 60 more than level 1 needs.
	if player.Level != 2 || player.Experience != 60 || player.Losses != 1 {
		t.Fatalf("level %d, experience %d, losses %d", player.Level, player.Experience, player.Losses)
	}
}

func TestPoorPlayersCanStillFight(t *testing.T) {
	player := NewPlayer(1)
	player.Medicine = 5
	battle, err := StartBattle(&player, "kallista")
	if err != nil {
		t.Fatal(err)
	}
	if battle.Medicine != 5 || player.Medicine != 0 {
		t.Fatalf("staked %d, left %d", battle.Medicine, player.Medicine)
	}
	FinishBattle(&player, &battle, true)
	if player.Medicine != 5+Stake.Medicine {
		t.Fatalf("medicine %d", player.Medicine)
	}
}

func TestNewPlayersCanLoseTwentyMatches(t *testing.T) {
	player := NewPlayer(1)
	matches, deliveries := 0, 0
	for {
		battle, err := StartBattle(&player, "timir")
		if errors.Is(err, ErrExhausted) && deliveries == 0 {
			deliveries++
			for _, id := range []string{"food", "health"} {
				if err := ImprovePlanet(&player, id); err != nil {
					t.Fatal(err)
				}
			}
			continue
		}
		if err != nil {
			break
		}
		if battle.Food != Stake.Food || battle.Medicine != Stake.Medicine || battle.Money != Stake.Money {
			t.Fatalf("match %d has only a stake of %+v", matches+1, battle)
		}
		FinishBattle(&player, &battle, false)
		matches++
	}
	if matches != 20 || player.Food != 0 || player.Medicine != 0 || player.Money != 0 {
		t.Fatalf("%d matches, left %+v", matches, player)
	}

	// Nobody is stuck: what is left, even nothing, brings the people back.
	for _, id := range []string{"food", "health"} {
		if err := ImprovePlanet(&player, id); err != nil {
			t.Fatal(err)
		}
	}
	battle, err := StartBattle(&player, "timir")
	if err != nil {
		t.Fatal(err)
	}
	FinishBattle(&player, &battle, true)
	if player.Food != OpponentStake.Food {
		t.Fatalf("%d food after a win", player.Food)
	}
	// Not low any more, so the usual price counts again.
	if cost := NeedCost(&player, "food"); cost.Food != 50 {
		t.Fatalf("food costs %+v", cost)
	}
}

func TestLowNeedsStopFights(t *testing.T) {
	player := NewPlayer(1)
	player.HealthNeed = low
	battle, err := StartBattle(&player, "timir")
	if err != nil {
		t.Fatal(err)
	}
	FinishBattle(&player, &battle, true)
	if player.FoodNeed != 95 || player.HealthNeed != 20 || CanFight(&player) {
		t.Fatalf("food %d, health %d", player.FoodNeed, player.HealthNeed)
	}
	before := player
	if _, err := StartBattle(&player, "timir"); !errors.Is(err, ErrExhausted) || player != before {
		t.Fatalf("got %v", err)
	}
}

func TestNobodyFightsThemselves(t *testing.T) {
	player := NewPlayer(1)
	for _, id := range []string{"orun", "nobody", ""} {
		if _, err := StartBattle(&player, id); !errors.Is(err, ErrUnknown) {
			t.Errorf("%q: %v", id, err)
		}
	}
	if len(Opponents(1)) != len(planets) {
		t.Error("every planet needs a guardian")
	}
}
