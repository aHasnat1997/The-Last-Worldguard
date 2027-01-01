package api

import (
	"context"
	"net/http"
	"runtime"
	"strconv"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"The-Last-Worldguard/internal/game"
	"The-Last-Worldguard/internal/models"
)

const (
	dayFormat = "2006-01-02"
	// sampleTime is how often the connected players are counted.
	sampleTime = 10 * time.Second
	bytesPerMB = 1 << 20
	// Days a chart can show.
	usualDays = 30
	maxDays   = 90
	week      = 7
	month     = 30
)

// Watch notes how many players are connected until the context ends.
func (s *Server) Watch(ctx context.Context) {
	ticker := time.NewTicker(sampleTime)
	defer ticker.Stop()
	for {
		select {
		case <-ctx.Done():
			return
		case <-ticker.C:
			s.metrics.Online(len(s.sockets.Activity().Players))
		}
	}
}

// measure counts the requests of the game. The dashboard asks all the time, so
// it would only see itself.
func (s *Server) measure(c *gin.Context) {
	start := time.Now()
	c.Next()
	s.metrics.Request(c.Writer.Status(), time.Since(start))
}

// dayAgo is the date some days ago, in UTC.
func dayAgo(days int) string { return time.Now().UTC().AddDate(0, 0, -days).Format(dayFormat) }

// midnight is when a day of the past began, in UTC.
func midnight(daysAgo int) time.Time {
	return time.Now().UTC().Truncate(24*time.Hour).AddDate(0, 0, -daysAgo)
}

// counts runs several counts and stops at the first error.
type counts struct{ err error }

func (k *counts) of(query *gorm.DB) int64 {
	var count int64
	if k.err == nil {
		k.err = query.Count(&count).Error
	}
	return count
}

// getLive tells what happens right now and how the server feels.
func (s *Server) getLive(c *gin.Context) {
	db := s.db.WithContext(c.Request.Context())
	activity := s.sockets.Activity()
	s.metrics.Online(len(activity.Players))

	start := time.Now()
	pool, err := s.db.DB()
	if err == nil {
		err = pool.PingContext(c.Request.Context())
	}
	ping := time.Since(start)
	if err != nil {
		s.failWith(c, err)
		return
	}
	var k counts
	today := midnight(0)
	todayView := gin.H{
		"active":        k.of(db.Model(&models.Visit{}).Where("day = ?", dayAgo(0))),
		"registrations": k.of(db.Model(&models.Account{}).Where("created_at >= ?", today)),
		"battles":       k.of(db.Model(&models.Battle{}).Where("created_at >= ?", today)),
	}
	if k.err != nil {
		s.failWith(c, k.err)
		return
	}
	var memory runtime.MemStats
	runtime.ReadMemStats(&memory)
	c.JSON(http.StatusOK, gin.H{
		"online": gin.H{
			"players": len(activity.Players), "connections": activity.Connections,
			"onlineFights": activity.OnlineFights, "battles": activity.Battles,
		},
		"today": todayView,
		"health": gin.H{
			"startedAt": s.startedAt, "databaseMs": float64(ping.Microseconds()) / 1000,
			"databaseConnections": pool.Stats().OpenConnections,
			"memoryMb":            memory.Sys / bytesPerMB, "goroutines": runtime.NumGoroutine(),
		},
		"minutes": s.metrics.LastHour(),
	})
}

func readDays(c *gin.Context) int {
	days, err := strconv.Atoi(c.Query("days"))
	if err != nil {
		return usualDays
	}
	return min(max(days, 1), maxDays)
}

// growthDay is one day of the charts.
type growthDay struct {
	Day           string `json:"day"`
	Registrations int    `json:"registrations"`
	Active        int    `json:"active"`
	Battles       int    `json:"battles"`
	Wins          int    `json:"wins"`
}

// change is a number of a period and of the one before it.
type change struct {
	Current  int64 `json:"current"`
	Previous int64 `json:"previous"`
}

// getGrowth counts the players and battles of the last days: ?days=.
func (s *Server) getGrowth(c *gin.Context) {
	db := s.db.WithContext(c.Request.Context())
	days := readDays(c)
	// Today counts as one of them.
	first, before := midnight(days-1), midnight(2*days-1)

	series := make([]growthDay, days)
	index := make(map[string]*growthDay, days)
	for i := range series {
		series[i].Day = dayAgo(days - 1 - i)
		index[series[i].Day] = &series[i]
	}
	var k counts
	// fill counts the rows of each day. All times are stored in UTC.
	fill := func(query *gorm.DB, day string, target func(*growthDay) *int) {
		var rows []struct {
			Day   string
			Count int
		}
		if k.err == nil {
			k.err = query.Select(day + " AS day, COUNT(*) AS count").Group(day).Scan(&rows).Error
		}
		for _, row := range rows {
			if found := index[row.Day]; found != nil {
				*target(found) = row.Count
			}
		}
	}
	accounts := func() *gorm.DB { return db.Model(&models.Account{}) }
	battles := func() *gorm.DB { return db.Model(&models.Battle{}) }
	visits := func() *gorm.DB { return db.Model(&models.Visit{}) }
	created := s.dayOf("created_at")
	fill(accounts().Where("created_at >= ?", first), created, func(d *growthDay) *int { return &d.Registrations })
	fill(battles().Where("created_at >= ?", first), created, func(d *growthDay) *int { return &d.Battles })
	fill(battles().Where("created_at >= ? AND status = ?", first, models.BattleWon), created,
		func(d *growthDay) *int { return &d.Wins })
	fill(visits().Where("day >= ?", dayAgo(days-1)), "day", func(d *growthDay) *int { return &d.Active })

	compare := func(query func() *gorm.DB) change {
		return change{
			k.of(query().Where("created_at >= ?", first)),
			k.of(query().Where("created_at >= ? AND created_at < ?", before, first)),
		}
	}
	active := func(from, to string) int64 {
		return k.of(visits().Where("day >= ? AND day <= ?", from, to).Distinct("account_id"))
	}
	hungry := db.Model(&models.Player{}).Where("food_need < ? OR health_need < ?", game.Low, game.Low)
	result := gin.H{
		"days":          series,
		"registrations": compare(accounts),
		"battles":       compare(battles),
		"active":        change{active(dayAgo(days-1), dayAgo(0)), active(dayAgo(2*days-1), dayAgo(days))},
		"totals": gin.H{
			"players": k.of(accounts()), "battles": k.of(battles()),
			"blocked":   k.of(accounts().Where("blocked_at IS NOT NULL")),
			"exhausted": k.of(hungry),
			"weekly":    active(dayAgo(week-1), dayAgo(0)), "monthly": active(dayAgo(month-1), dayAgo(0)),
		},
	}
	if k.err != nil {
		s.failWith(c, k.err)
		return
	}
	c.JSON(http.StatusOK, result)
}

// dayOf is the SQL for the date of a column.
func (s *Server) dayOf(column string) string {
	if s.db.Name() == "postgres" {
		return "to_char(" + column + " AT TIME ZONE 'UTC', 'YYYY-MM-DD')"
	}
	return "substr(" + column + ", 1, 10)"
}
