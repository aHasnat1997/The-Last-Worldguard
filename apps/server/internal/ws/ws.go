// Package ws connects players: it brings invitations and relays online fights.
//
// Both browsers of a fight run the same rules. They only exchange which buttons
// are held, so the server never needs to know the rules. Everything is kept in
// memory, so all players must be connected to the same running server.
package ws

import (
	"encoding/json"
	"net/http"
	"sync"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/gorilla/websocket"

	"The-Last-Worldguard/internal/cors"
)

const (
	maxMessageBytes = 4096
	writeTimeout    = 5 * time.Second
	// helloTimeout is how long a new connection may stay a stranger.
	helloTimeout = 10 * time.Second
	// A connection that does not answer the pings for this long is dead.
	silenceTimeout = 30 * time.Second
	pingInterval   = 10 * time.Second
	// queueSize is far more than a client that still reads ever has waiting.
	queueSize = 256
	// maxPerSecond is several times more than a fight sends.
	maxPerSecond = 300
)

// Server tracks who is connected.
type Server struct {
	upgrader websocket.Upgrader
	hub      *hub

	mu     sync.Mutex
	conns  map[*websocket.Conn]struct{}
	closed bool
}

// NewServer accepts connections only from the listed origins.
func NewServer(origins cors.Origins, directory Directory) *Server {
	return &Server{
		upgrader: websocket.Upgrader{
			CheckOrigin: func(r *http.Request) bool {
				return origins.Allows(r.Header.Get("Origin"))
			},
		},
		hub:   newHub(directory),
		conns: make(map[*websocket.Conn]struct{}),
	}
}

// Handle serves one connection until the client leaves or the server closes.
func (s *Server) Handle(c *gin.Context) {
	conn, err := s.upgrader.Upgrade(c.Writer, c.Request, nil)
	if err != nil {
		return // Upgrade has already written the error response.
	}
	if !s.add(conn) {
		goingAway(conn)
		return
	}
	defer s.remove(conn)
	conn.SetReadLimit(maxMessageBytes)

	account, ok := s.welcome(conn)
	if !ok {
		return
	}
	client := &client{account: account, queue: make(chan any, queueSize), drop: func() { _ = conn.Close() }}
	s.hub.join(client)
	done := make(chan struct{})
	go func() {
		defer close(done)
		write(conn, client.queue)
	}()
	client.send(plain{"welcome"})
	s.listen(c, conn, client)
	s.hub.leave(client)
	close(client.queue)
	<-done
}

// welcome waits for the access token. Browsers cannot send it as a header
// here, and in the address it would end up in logs.
func (s *Server) welcome(conn *websocket.Conn) (uint, bool) {
	_ = conn.SetReadDeadline(time.Now().Add(helloTimeout))
	var hello request
	if err := conn.ReadJSON(&hello); err != nil {
		return 0, false
	}
	if hello.Type == "hello" {
		if account, ok := s.hub.directory.Authenticate(hello.Token); ok {
			return account, true
		}
	}
	_ = conn.SetWriteDeadline(time.Now().Add(writeTimeout))
	_ = conn.WriteJSON(plain{"denied"})
	return 0, false
}

func (s *Server) listen(c *gin.Context, conn *websocket.Conn, client *client) {
	stayAlive := func() { _ = conn.SetReadDeadline(time.Now().Add(silenceTimeout)) }
	stayAlive()
	conn.SetPongHandler(func(string) error {
		stayAlive()
		return nil
	})
	second, count := time.Now(), 0
	for {
		// On a close frame, ReadMessage replies to it and returns an error.
		_, data, err := conn.ReadMessage()
		if err != nil {
			return
		}
		if now := time.Now(); now.Sub(second) > time.Second {
			second, count = now, 0
		}
		if count++; count > maxPerSecond {
			return
		}
		stayAlive()
		var in request
		if json.Unmarshal(data, &in) != nil {
			continue
		}
		s.hub.handle(c.Request.Context(), client, in)
	}
}

// write is the only place that sends to a connection after the welcome.
func write(conn *websocket.Conn, queue <-chan any) {
	ticker := time.NewTicker(pingInterval)
	defer ticker.Stop()
	// Unblocks the reader when writing fails.
	defer func() { _ = conn.Close() }()
	for {
		select {
		case message, ok := <-queue:
			if !ok {
				return
			}
			if conn.SetWriteDeadline(time.Now().Add(writeTimeout)) != nil || conn.WriteJSON(message) != nil {
				return
			}
		case <-ticker.C:
			if conn.WriteControl(websocket.PingMessage, nil, time.Now().Add(writeTimeout)) != nil {
				return
			}
		}
	}
}

// Close sends a "going away" close frame to every client and rejects new ones.
func (s *Server) Close() {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.closed = true
	for conn := range s.conns {
		goingAway(conn)
		delete(s.conns, conn)
	}
}

func (s *Server) add(conn *websocket.Conn) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.closed {
		return false
	}
	s.conns[conn] = struct{}{}
	return true
}

func (s *Server) remove(conn *websocket.Conn) {
	s.mu.Lock()
	defer s.mu.Unlock()
	delete(s.conns, conn)
	_ = conn.Close()
}

// goingAway is safe to call while another goroutine reads or writes the connection.
func goingAway(conn *websocket.Conn) {
	payload := websocket.FormatCloseMessage(websocket.CloseGoingAway, "server shutting down")
	_ = conn.WriteControl(websocket.CloseMessage, payload, time.Now().Add(writeTimeout))
	_ = conn.Close()
}
