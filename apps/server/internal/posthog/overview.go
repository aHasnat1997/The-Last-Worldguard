package posthog

import (
	"context"
	"fmt"
	"math"

	"golang.org/x/sync/errgroup"
)

// maxParallel stays below the three queries that PostHog runs at once for a project.
const maxParallel = 2

// Change is a number of a period and of the one before it.
type Change struct {
	Current  int `json:"current"`
	Previous int `json:"previous"`
}

// Day is one day of traffic.
type Day struct {
	Day       string `json:"day"`
	Visitors  int    `json:"visitors"`
	Sessions  int    `json:"sessions"`
	Pageviews int    `json:"pageviews"`
}

// Share is one line of a ranking.
type Share struct {
	Name     string `json:"name"`
	Count    int    `json:"count"`
	Visitors int    `json:"visitors"`
}

// Overview is the traffic of a period.
type Overview struct {
	Visitors  Change `json:"visitors"`
	Sessions  Change `json:"sessions"`
	Pageviews Change `json:"pageviews"`
	// SessionSeconds is how long a session takes on average.
	SessionSeconds Change `json:"sessionSeconds"`
	// BouncePercent is how many sessions ended on their first page.
	BouncePercent Change  `json:"bouncePercent"`
	Days          []Day   `json:"days"`
	Pages         []Share `json:"pages"`
	Sources       []Share `json:"sources"`
	Countries     []Share `json:"countries"`
	Devices       []Share `json:"devices"`
	Browsers      []Share `json:"browsers"`
	Events        []Share `json:"events"`
}

// Live is who is there right now.
type Live struct {
	// Visitors were active in the last 5 minutes.
	Visitors int `json:"visitors"`
	// Minutes are the visitors of each of the last 30 minutes, oldest first.
	Minutes   []int   `json:"minutes"`
	Countries []Share `json:"countries"`
}

// Check finds out whether the project can be read.
func (c Client) Check(ctx context.Context) error {
	_, err := c.Query(ctx, "SELECT 1")
	return err
}

// Overview asks for everything about the last days, and compares it with as
// many days before.
func (c Client) Overview(ctx context.Context, days int) (Overview, error) {
	var (
		overview = Overview{}
		recent   = fmt.Sprintf("timestamp >= now() - INTERVAL %d DAY", days)
		both     = fmt.Sprintf("timestamp >= now() - INTERVAL %d DAY", 2*days)
		views    = recent + " AND event = '$pageview'"
	)
	group, ctx := errgroup.WithContext(ctx)
	group.SetLimit(maxParallel)
	ask := func(query string, read func(rows []Row)) {
		group.Go(func() error {
			rows, err := c.Query(ctx, query)
			if err == nil {
				read(rows)
			}
			return err
		})
	}
	rank := func(target *[]Share, name, where string, limit int) {
		query := fmt.Sprintf("SELECT %s AS name, count() AS total, uniq(person_id) FROM events "+
			"WHERE %s GROUP BY name ORDER BY total DESC LIMIT %d", name, where, limit)
		ask(query, func(rows []Row) { *target = shares(rows) })
	}

	ask(fmt.Sprintf("SELECT uniqIf(person_id, %[1]s), uniqIf(person_id, NOT (%[1]s)), "+
		"uniqIf(properties.$session_id, %[1]s), uniqIf(properties.$session_id, NOT (%[1]s)), "+
		"countIf(event = '$pageview' AND %[1]s), countIf(event = '$pageview' AND NOT (%[1]s)) "+
		"FROM events WHERE %[2]s", recent, both), func(rows []Row) {
		if len(rows) > 0 {
			overview.Visitors = change(rows[0], 0)
			overview.Sessions = change(rows[0], 2)
			overview.Pageviews = change(rows[0], 4)
		}
	})
	started := fmt.Sprintf("$start_timestamp >= now() - INTERVAL %d DAY", days)
	ask(fmt.Sprintf("SELECT avgIf($session_duration, %[1]s), avgIf($session_duration, NOT (%[1]s)), "+
		"100 * avgIf($is_bounce, %[1]s), 100 * avgIf($is_bounce, NOT (%[1]s)) "+
		"FROM sessions WHERE $start_timestamp >= now() - INTERVAL %[2]d DAY", started, 2*days), func(rows []Row) {
		if len(rows) > 0 {
			overview.SessionSeconds = change(rows[0], 0)
			overview.BouncePercent = change(rows[0], 2)
		}
	})
	ask("SELECT toString(toDate(timestamp)) AS day, uniq(person_id), uniq(properties.$session_id), "+
		"countIf(event = '$pageview') FROM events WHERE "+recent+" GROUP BY day ORDER BY day LIMIT 400",
		func(rows []Row) {
			overview.Days = make([]Day, 0, len(rows))
			for _, row := range rows {
				overview.Days = append(overview.Days,
					Day{row.Text(0), round(row.Number(1)), round(row.Number(2)), round(row.Number(3))})
			}
		})
	ask("SELECT $channel_type AS name, count() AS total FROM sessions WHERE "+started+
		" GROUP BY name ORDER BY total DESC LIMIT 8", func(rows []Row) { overview.Sources = shares(rows) })
	rank(&overview.Pages, "properties.$pathname", views, 10)
	rank(&overview.Countries, "properties.$geoip_country_code", views, 10)
	rank(&overview.Devices, "properties.$device_type", views, 5)
	rank(&overview.Browsers, "properties.$browser", views, 6)
	rank(&overview.Events, "event", recent, 15)
	return overview, group.Wait()
}

// liveMinutes is how far back Live looks.
const liveMinutes = 30

// Live asks who is there right now.
func (c Client) Live(ctx context.Context) (Live, error) {
	live := Live{Minutes: make([]int, liveMinutes)}
	where := fmt.Sprintf("timestamp >= now() - INTERVAL %d MINUTE AND timestamp <= now()", liveMinutes)
	rows, err := c.Query(ctx, "SELECT dateDiff('minute', timestamp, now()) AS ago, uniq(person_id) "+
		"FROM events WHERE "+where+" GROUP BY ago LIMIT 60")
	if err != nil {
		return live, err
	}
	for _, row := range rows {
		if ago := round(row.Number(0)); ago >= 0 && ago < liveMinutes {
			live.Minutes[liveMinutes-1-ago] = round(row.Number(1))
		}
	}
	rows, err = c.Query(ctx, "SELECT uniq(person_id) FROM events WHERE timestamp >= now() - INTERVAL 5 MINUTE")
	if err != nil {
		return live, err
	}
	if len(rows) > 0 {
		live.Visitors = round(rows[0].Number(0))
	}
	rows, err = c.Query(ctx, "SELECT properties.$geoip_country_code AS name, count() AS total, uniq(person_id) "+
		"FROM events WHERE "+where+" GROUP BY name ORDER BY total DESC LIMIT 4")
	live.Countries = shares(rows)
	return live, err
}

func round(number float64) int { return int(math.Round(number)) }

// change reads two columns next to each other: now, and before.
func change(row Row, first int) Change {
	return Change{round(row.Number(first)), round(row.Number(first + 1))}
}

func shares(rows []Row) []Share {
	all := make([]Share, 0, len(rows))
	for _, row := range rows {
		all = append(all, Share{row.Text(0), round(row.Number(1)), round(row.Number(2))})
	}
	return all
}
