// Package ws serves the WebSocket endpoint.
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
)

type message struct {
	Type string `json:"type"`
}

// Server upgrades requests and tracks open connections so they can be closed on shutdown.
type Server struct {
	upgrader websocket.Upgrader

	mu     sync.Mutex
	conns  map[*websocket.Conn]struct{}
	closed bool
}

// NewServer accepts upgrades only from the listed origins.
func NewServer(origins cors.Origins) *Server {
	return &Server{
		upgrader: websocket.Upgrader{
			CheckOrigin: func(r *http.Request) bool {
				return origins.Allows(r.Header.Get("Origin"))
			},
		},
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

	for {
		// On a close frame, ReadMessage replies to it and returns an error.
		_, data, err := conn.ReadMessage()
		if err != nil {
			return
		}

		var in message
		if json.Unmarshal(data, &in) != nil || in.Type != "ping" {
			continue
		}
		if err := conn.SetWriteDeadline(time.Now().Add(writeTimeout)); err != nil {
			return
		}
		if err := conn.WriteJSON(message{Type: "pong"}); err != nil {
			return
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
