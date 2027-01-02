package ws

import (
	"context"
	"strconv"
	"time"
)

const (
	// maxInput is one more than all buttons held together: one bit for each.
	maxInput = 1 << 10
	// maxSteps is how many steps may arrive in one message.
	maxSteps = 60
	// tireTime is how long the database may take to note a fight.
	tireTime = 10 * time.Second
)

var sideNames = [2]string{"left", "right"}

// fight connects two clients. The hub's lock guards all of it.
type fight struct {
	id      uint64
	clients [2]*client // The challenger is on the left.
	ready   [2]bool
	// sent counts the steps each side has sent. Nobody gets far ahead of the
	// other, so whoever has sent less is the one holding up the fight.
	sent [2]int
	// finished is set when a browser has reached the end of the fight.
	finished [2]bool
	rematch  [2]bool
	gone     [2]bool
	ended    bool
	watch    *time.Timer
}

func (f *fight) isOver() bool {
	return f.ended || (f.finished[0] && f.finished[1])
}

func (f *fight) sideOf(c *client) int {
	if f.clients[0] == c {
		return 0
	}
	return 1
}

func accountKey(account uint) string { return strconv.FormatUint(uint64(account), 10) }

// startFight brings two clients together. The caller holds the lock.
func (h *hub) startFight(clients [2]*client, players [2]Player) {
	h.nextID++
	created := &fight{id: h.nextID, clients: clients}
	// Whoever has not loaded the fight by then never will.
	created.watch = time.AfterFunc(h.loadTime, func() {
		h.mu.Lock()
		defer h.mu.Unlock()
		if !created.ready[0] || !created.ready[1] {
			h.end(created, "notReady", "")
		}
	})
	for side, c := range clients {
		c.fight = created
		c.send(fightStart{"fight", created.id, sideNames[side], players[0], players[1]})
	}
}

// end stops a fight that has not come to its own end. The caller holds the lock.
func (h *hub) end(f *fight, reason, winner string) {
	if f.isOver() {
		return
	}
	f.ended = true
	f.watch.Stop()
	for side, c := range f.clients {
		if !f.gone[side] {
			c.send(fightEnd{"ended", reason, winner})
		}
	}
}

// tire takes what a fight costs from both sides.
func (h *hub) tire(accounts ...uint) {
	ctx, cancel := context.WithTimeout(context.Background(), tireTime)
	defer cancel()
	for _, account := range accounts {
		h.directory.Tire(ctx, account)
	}
}

// leaveFight takes a client out of their fight. Leaving before the end loses
// it. The caller holds the lock.
func (h *hub) leaveFight(c *client) {
	f := c.fight
	if f == nil {
		return
	}
	c.fight = nil
	side := f.sideOf(c)
	f.gone[side] = true
	// Somebody who has seen the end may go, even if the other one is a moment behind.
	if !f.finished[side] {
		h.end(f, "left", sideNames[1-side])
	}
	if !f.gone[1-side] {
		f.clients[1-side].send(plain{"gone"})
	}
}

// handleFight passes on what happens in a fight. The caller holds the lock.
func (h *hub) handleFight(c *client, in request) {
	f := c.fight
	side := f.sideOf(c)
	other := f.clients[1-side]
	if in.Type == "finished" {
		f.finished[side] = true
		// The other browser needs nothing more to get there too.
		f.watch.Stop()
	}
	// Nobody is there any more to pass anything on to.
	if f.ended || f.gone[1-side] {
		return
	}
	switch in.Type {
	case "ready":
		if f.ready[side] {
			return
		}
		f.ready[side] = true
		if f.ready[1-side] {
			f.watch.Stop()
			h.watchSilence(f)
			c.send(plain{"start"})
			other.send(plain{"start"})
			// It counts from here, so leaving does not save anything. Without the
			// lock, because the database may take a while.
			go h.tire(f.clients[0].account, f.clients[1].account)
		}
	case "steps":
		if !f.ready[0] || !f.ready[1] || !areSteps(in.Steps) {
			return
		}
		f.sent[side] += len(in.Steps)
		f.watch.Reset(h.silenceTime)
		other.send(fightInputs{"steps", in.Steps, in.Ahead})
	case "broken":
		// The two browsers have calculated different fights, so nobody can win it.
		h.end(f, "broken", "")
	case "check":
		other.send(fightCheck{"check", in.Step, in.Sum})
	}
}

func areSteps(steps []int) bool {
	if len(steps) == 0 || len(steps) > maxSteps {
		return false
	}
	for _, step := range steps {
		if step < 0 || step >= maxInput {
			return false
		}
	}
	return true
}

// watchSilence ends a fight that has stopped, for example because somebody has
// switched to another tab. The caller holds the lock.
func (h *hub) watchSilence(f *fight) {
	f.watch = time.AfterFunc(h.silenceTime, func() {
		h.mu.Lock()
		defer h.mu.Unlock()
		if f.finished[0] || f.finished[1] {
			return
		}
		winner := ""
		switch {
		case f.sent[0] < f.sent[1]:
			winner = sideNames[1]
		case f.sent[1] < f.sent[0]:
			winner = sideNames[0]
		}
		h.end(f, "silent", winner)
	})
}

// rematch starts the same fight again once both want it.
func (h *hub) rematch(ctx context.Context, c *client) {
	h.mu.Lock()
	f := c.fight
	if f == nil || !f.finished[f.sideOf(c)] && !f.ended || f.gone[1-f.sideOf(c)] {
		h.mu.Unlock()
		return
	}
	side := f.sideOf(c)
	if f.rematch[side] {
		h.mu.Unlock()
		return
	}
	f.rematch[side] = true
	f.clients[1-side].send(plain{"rematch"})
	isAgreed := f.rematch[0] && f.rematch[1]
	h.mu.Unlock()
	if !isAgreed {
		return
	}

	var players [2]Player
	for i, player := range f.clients {
		described, err := h.directory.Describe(ctx, player.account)
		if err != nil {
			refuseBroken(c)
			return
		}
		players[i] = described
	}
	h.mu.Lock()
	defer h.mu.Unlock()
	if f.gone[0] || f.gone[1] {
		return
	}
	if !players[0].CanFight || !players[1].CanFight {
		f.rematch = [2]bool{}
		for _, player := range f.clients {
			refuse(player, "exhausted", tooTired)
		}
		return
	}
	h.startFight(f.clients, players)
}
