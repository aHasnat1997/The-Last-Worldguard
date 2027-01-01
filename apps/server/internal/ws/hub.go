package ws

import (
	"context"
	"strings"
	"sync"
	"time"

	"The-Last-Worldguard/internal/auth"
)

// client is one open game: a tab of a player's browser.
type client struct {
	account uint
	queue   chan any
	// drop closes the connection.
	drop func()

	// The hub's lock guards everything below.
	invite *invite // The challenge this client has sent.
	fight  *fight
	// isBusy is set during a fight against the computer.
	isBusy bool
}

// send never waits. A client that has stopped reading is cut off, so that it
// cannot hold up everybody else.
func (c *client) send(message any) {
	select {
	case c.queue <- message:
	default:
		c.drop()
	}
}

func (c *client) isFree() bool {
	return !c.isBusy && (c.fight == nil || c.fight.isOver())
}

// invite is a challenge that waits for an answer.
type invite struct {
	id     uint64
	from   *client
	to     uint
	expiry *time.Timer
}

// hub knows who is connected, who has challenged whom, and who fights.
type hub struct {
	directory Directory
	// limiter keeps players from being flooded, and from trying out many addresses.
	limiter *auth.Limiter
	// How long things may take. Tests shorten them.
	inviteTime, loadTime, silenceTime time.Duration

	mu      sync.Mutex
	clients map[uint]map[*client]struct{}
	invites map[uint64]*invite
	nextID  uint64
}

func newHub(directory Directory) *hub {
	return &hub{
		directory:   directory,
		limiter:     auth.NewLimiter(20, 5*time.Minute),
		inviteTime:  45 * time.Second,
		loadTime:    time.Minute,
		silenceTime: 12 * time.Second,
		clients:     make(map[uint]map[*client]struct{}),
		invites:     make(map[uint64]*invite),
	}
}

func (h *hub) join(c *client) {
	h.mu.Lock()
	defer h.mu.Unlock()
	if h.clients[c.account] == nil {
		h.clients[c.account] = make(map[*client]struct{})
	}
	h.clients[c.account][c] = struct{}{}
}

func (h *hub) leave(c *client) {
	h.mu.Lock()
	defer h.mu.Unlock()
	delete(h.clients[c.account], c)
	if len(h.clients[c.account]) == 0 {
		delete(h.clients, c.account)
	}
	h.endInvite(c.invite, "cancelled")
	h.leaveFight(c)
}

// handle does what a client asks for. Anything unknown is ignored, because an
// older version of the game may still be open somewhere.
func (h *hub) handle(ctx context.Context, c *client, in request) {
	switch in.Type {
	case "ping":
		c.send(plain{"pong"})
	case "invite":
		h.sendInvite(ctx, c, in.Email)
	case "accept":
		h.accept(ctx, c, in.ID)
	case "rematch":
		h.rematch(ctx, c)
	default:
		h.mu.Lock()
		defer h.mu.Unlock()
		h.handleQuick(c, in)
	}
}

// handleQuick does what needs no database. The caller holds the lock.
func (h *hub) handleQuick(c *client, in request) {
	switch in.Type {
	case "busy":
		c.isBusy = in.Busy
	case "cancel":
		h.endInvite(c.invite, "cancelled")
	case "decline":
		if found := h.invites[in.ID]; found != nil && found.to == c.account {
			h.endInvite(found, "declined")
		}
	case "leave":
		h.leaveFight(c)
	default:
		if c.fight != nil {
			h.handleFight(c, in)
		}
	}
}

// tooTired does not say whose people it is about, because both read it.
const tooTired = "The people of one of you need food or care before the next fight."

// refuse tells a client why something did not work.
func refuse(c *client, code, message string) {
	c.send(refusal{"refused", code, message})
}

func refuseBroken(c *client) {
	refuse(c, "server", "The server has a problem. Try again later.")
}

// sendInvite challenges the player with an email address.
func (h *hub) sendInvite(ctx context.Context, c *client, email string) {
	if !h.limiter.Allow(accountKey(c.account)) {
		refuse(c, "too_many", "Too many challenges. Wait a few minutes and try again.")
		return
	}
	target, err := h.directory.FindByEmail(ctx, strings.ToLower(strings.TrimSpace(email)))
	if err != nil {
		refuseBroken(c)
		return
	}
	if target == c.account {
		refuse(c, "self", "You cannot challenge yourself. Type the email of a friend.")
		return
	}
	from, err := h.directory.Describe(ctx, c.account)
	if err != nil {
		refuseBroken(c)
		return
	}
	if !from.CanFight {
		refuse(c, "exhausted", "Your people need food or care before the next fight.")
		return
	}

	h.mu.Lock()
	defer h.mu.Unlock()
	if !c.isFree() {
		return
	}
	online := h.clients[target]
	if target == 0 || len(online) == 0 {
		// The same answer for both, so that nobody can find out who has an account.
		refuse(c, "offline", "No player with this email is online right now.")
		return
	}
	var free []*client
	for other := range online {
		if other.isFree() {
			free = append(free, other)
		}
	}
	if len(free) == 0 {
		refuse(c, "busy", "This player is in a fight right now. Try again soon.")
		return
	}
	h.endInvite(c.invite, "cancelled")
	h.nextID++
	created := &invite{id: h.nextID, from: c, to: target}
	created.expiry = time.AfterFunc(h.inviteTime, func() {
		h.mu.Lock()
		defer h.mu.Unlock()
		h.endInvite(created, "expired")
	})
	h.invites[created.id] = created
	c.invite = created
	c.send(invitation{Type: "invited", ID: created.id})
	for _, other := range free {
		other.send(invitation{Type: "invitation", ID: created.id, From: &from})
	}
}

// endInvite forgets a challenge and tells both sides. The caller holds the lock.
func (h *hub) endInvite(ended *invite, reason string) {
	if ended == nil || h.invites[ended.id] != ended {
		return
	}
	ended.expiry.Stop()
	delete(h.invites, ended.id)
	ended.from.invite = nil
	message := invitation{Type: "invitationEnded", ID: ended.id, Reason: reason}
	ended.from.send(message)
	for other := range h.clients[ended.to] {
		other.send(message)
	}
}

// accept starts the fight of a challenge.
func (h *hub) accept(ctx context.Context, c *client, id uint64) {
	h.mu.Lock()
	found := h.invites[id]
	if found == nil || found.to != c.account || !c.isFree() {
		h.mu.Unlock()
		refuse(c, "gone", "This challenge is over.")
		return
	}
	from := found.from
	h.mu.Unlock()

	// Without the lock, because the database may take a while.
	left, leftErr := h.directory.Describe(ctx, from.account)
	right, rightErr := h.directory.Describe(ctx, c.account)
	if leftErr != nil || rightErr != nil {
		refuseBroken(c)
		return
	}

	h.mu.Lock()
	defer h.mu.Unlock()
	if h.invites[id] != found || !c.isFree() || !from.isFree() {
		refuse(c, "gone", "This challenge is over.")
		return
	}
	if !left.CanFight || !right.CanFight {
		h.endInvite(found, "declined")
		refuse(c, "exhausted", tooTired)
		return
	}
	h.endInvite(found, "accepted")
	h.endInvite(c.invite, "cancelled")
	h.leaveFight(from)
	h.leaveFight(c)
	h.startFight([2]*client{from, c}, [2]Player{left, right})
}
