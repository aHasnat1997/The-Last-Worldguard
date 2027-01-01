package auth

import (
	"sync"
	"time"
)

// maxKeys is when a limiter looks for entries to forget.
const maxKeys = 10_000

// Limiter counts attempts, so that nobody can try many passwords. It counts in
// memory, so every running server has its own count.
type Limiter struct {
	limit  int
	window time.Duration

	mu       sync.Mutex
	attempts map[string]attempts
}

type attempts struct {
	count int
	until time.Time
}

// NewLimiter allows a number of attempts for each key in a time window.
func NewLimiter(limit int, window time.Duration) *Limiter {
	return &Limiter{limit: limit, window: window, attempts: make(map[string]attempts)}
}

// Allow counts an attempt and reports whether it may go on.
func (l *Limiter) Allow(key string) bool {
	l.mu.Lock()
	defer l.mu.Unlock()
	now := time.Now()
	if len(l.attempts) >= maxKeys {
		for other, entry := range l.attempts {
			if now.After(entry.until) {
				delete(l.attempts, other)
			}
		}
	}
	entry := l.attempts[key]
	if now.After(entry.until) {
		entry = attempts{until: now.Add(l.window)}
	}
	entry.count++
	l.attempts[key] = entry
	return entry.count <= l.limit
}

// Reset forgets the attempts of a key, after it turned out to be the right person.
func (l *Limiter) Reset(key string) {
	l.mu.Lock()
	defer l.mu.Unlock()
	delete(l.attempts, key)
}
