package ws

import "context"

// Player is what others see of somebody.
type Player struct {
	Name       string `json:"name"`
	HeroID     string `json:"heroId"`
	PlanetName string `json:"planetName"` // Empty for the name of the hero's planet.
	Ground     string `json:"ground"`     // Empty for the hero's own ground.
	Level      int    `json:"level"`
	// CanFight is false while their people need food or care. Nobody else has to know.
	CanFight bool `json:"-"`
}

// Directory knows the accounts.
type Directory interface {
	// Authenticate finds the account of an access token.
	Authenticate(token string) (account uint, ok bool)
	// FindByEmail finds an account, or returns 0.
	FindByEmail(ctx context.Context, email string) (uint, error)
	// Describe tells what others see of an account.
	Describe(ctx context.Context, account uint) (Player, error)
	// Tire takes what a fight costs the people of an account.
	Tire(ctx context.Context, account uint)
}

// request is anything a client can send. Which fields count depends on the type.
type request struct {
	Type  string `json:"type"`
	Token string `json:"token"`
	Email string `json:"email"`
	ID    uint64 `json:"id"`
	Busy  bool   `json:"busy"`
	Steps []int  `json:"steps"`
	// Ahead is how many steps this side seems to be in front of the other.
	Ahead int `json:"ahead"`
	Step  int `json:"step"`
	Sum   int `json:"sum"`
}

// invitation is what both sides hear about a challenge.
type invitation struct {
	Type string  `json:"type"`
	ID   uint64  `json:"id"`
	From *Player `json:"from,omitempty"`
	// Reason tells why it ended.
	Reason string `json:"reason,omitempty"`
}

type refusal struct {
	Type    string `json:"type"`
	Code    string `json:"code"`
	Message string `json:"message"`
}

type plain struct {
	Type string `json:"type"`
}

type fightStart struct {
	Type string `json:"type"`
	ID   uint64 `json:"id"`
	// Side is where the receiver stands. The challenger is on the left.
	Side  string `json:"side"`
	Left  Player `json:"left"`
	Right Player `json:"right"`
}

type fightInputs struct {
	Type  string `json:"type"`
	Steps []int  `json:"steps"`
	Ahead int    `json:"ahead"`
}

type fightCheck struct {
	Type string `json:"type"`
	Step int    `json:"step"`
	Sum  int    `json:"sum"`
}

type fightEnd struct {
	Type   string `json:"type"`
	Reason string `json:"reason"`
	// Winner is "left", "right", or empty when nobody wins.
	Winner string `json:"winner"`
}
