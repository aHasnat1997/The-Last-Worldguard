// Package metrics counts what the server does, minute by minute. It counts in
// memory, so it starts again with the server.
package metrics

import (
	"net/http"
	"sync"
	"time"
)

// length is how many minutes are kept.
const length = 60

// Minute is what happened in one minute.
type Minute struct {
	Time time.Time `json:"time"`
	// Requests are those of the game, without the dashboard.
	Requests int `json:"requests"`
	// Errors are requests the server failed to answer.
	Errors    int `json:"errors"`
	AverageMs int `json:"averageMs"`
	// Online is the most players that were connected at once.
	Online int `json:"online"`

	total time.Duration
}

// Recorder keeps the last hour.
type Recorder struct {
	now func() time.Time

	mu      sync.Mutex
	minutes [length]Minute
}

// NewRecorder starts with nothing.
func NewRecorder() *Recorder { return &Recorder{now: time.Now} }

// current finds the minute it is now. The caller holds the lock.
func (r *Recorder) current() *Minute {
	now := r.now().UTC().Truncate(time.Minute)
	minute := &r.minutes[(now.Unix()/60)%length]
	if !minute.Time.Equal(now) {
		*minute = Minute{Time: now}
	}
	return minute
}

// Request notes an answered request.
func (r *Recorder) Request(status int, took time.Duration) {
	r.mu.Lock()
	defer r.mu.Unlock()
	minute := r.current()
	minute.Requests++
	minute.total += took
	if status >= http.StatusInternalServerError {
		minute.Errors++
	}
}

// Online notes how many players are connected right now.
func (r *Recorder) Online(players int) {
	r.mu.Lock()
	defer r.mu.Unlock()
	minute := r.current()
	minute.Online = max(minute.Online, players)
}

// LastHour returns every minute, oldest first, also those in which nothing happened.
func (r *Recorder) LastHour() []Minute {
	r.mu.Lock()
	defer r.mu.Unlock()
	now := r.current().Time
	hour := make([]Minute, 0, length)
	for ago := length - 1; ago >= 0; ago-- {
		at := now.Add(-time.Duration(ago) * time.Minute)
		minute := r.minutes[(at.Unix()/60)%length]
		if !minute.Time.Equal(at) {
			minute = Minute{Time: at}
		}
		if minute.Requests > 0 {
			minute.AverageMs = int(minute.total.Milliseconds()) / minute.Requests
		}
		hour = append(hour, minute)
	}
	return hour
}
