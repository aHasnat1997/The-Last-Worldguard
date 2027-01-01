package metrics

import (
	"testing"
	"time"
)

func TestTheLastHourForgetsWhatIsOlder(t *testing.T) {
	now := time.Date(2027, 1, 1, 12, 0, 30, 0, time.UTC)
	recorder := NewRecorder()
	recorder.now = func() time.Time { return now }

	recorder.Request(200, 10*time.Millisecond)
	recorder.Request(500, 30*time.Millisecond)
	recorder.Online(3)
	recorder.Online(1)
	now = now.Add(2 * time.Minute)
	hour := recorder.LastHour()
	got := hour[length-3]
	if len(hour) != length || got.Requests != 2 || got.Errors != 1 || got.AverageMs != 20 || got.Online != 3 {
		t.Fatalf("got %+v", got)
	}
	if last := hour[length-1]; last.Requests != 0 || !last.Time.Equal(now.Truncate(time.Minute)) {
		t.Fatalf("the current minute is %+v", last)
	}

	now = now.Add(time.Hour)
	for _, minute := range recorder.LastHour() {
		if minute.Requests != 0 || minute.Online != 0 {
			t.Fatalf("still there: %+v", minute)
		}
	}
}
