package ws

import (
	"maps"
	"slices"
	"time"
)

// farewellTime is how long a message may take to arrive before its connection is closed.
const farewellTime = time.Second

type farewell struct {
	Type    string `json:"type"`
	Message string `json:"message"`
}

// Activity is what happens between the players right now.
type Activity struct {
	// Players are the accounts that are connected.
	Players []uint
	// Connections can be more, because a player can have several tabs.
	Connections int
	// OnlineFights are fights between two players.
	OnlineFights int
	// Battles are players who fight the computer.
	Battles int
}

// Activity counts who is connected and who fights.
func (s *Server) Activity() Activity {
	h := s.hub
	h.mu.Lock()
	defer h.mu.Unlock()
	now := Activity{Players: slices.Collect(maps.Keys(h.clients))}
	fights := make(map[*fight]struct{})
	for _, clients := range h.clients {
		for c := range clients {
			now.Connections++
			if c.isBusy {
				now.Battles++
			}
			if c.fight != nil && !c.fight.isOver() {
				fights[c.fight] = struct{}{}
			}
		}
	}
	now.OnlineFights = len(fights)
	return now
}

// Block tells every open game of an account that it is over, and disconnects it.
func (s *Server) Block(account uint, message string) {
	h := s.hub
	h.mu.Lock()
	defer h.mu.Unlock()
	for c := range h.clients[account] {
		h.leaveFight(c)
		h.endInvite(c.invite, "cancelled")
		c.send(farewell{"blocked", message})
		time.AfterFunc(farewellTime, c.drop)
	}
}

// Refresh tells every open game of an account to load its player again.
func (s *Server) Refresh(account uint) {
	h := s.hub
	h.mu.Lock()
	defer h.mu.Unlock()
	for c := range h.clients[account] {
		c.send(plain{"playerChanged"})
	}
}
