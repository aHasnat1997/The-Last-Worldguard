// Package cors holds the origin allow-list shared by HTTP CORS and WebSocket upgrades.
package cors

import (
	"slices"
	"strings"
)

// Origins is the list of origins allowed by CORS_ORIGIN.
type Origins []string

// Parse splits a comma-separated CORS_ORIGIN value.
func Parse(value string) Origins {
	var origins Origins
	for _, origin := range strings.Split(value, ",") {
		if origin = strings.TrimRight(strings.TrimSpace(origin), "/"); origin != "" {
			origins = append(origins, origin)
		}
	}
	return origins
}

// Allows reports whether origin is listed.
func (o Origins) Allows(origin string) bool {
	return slices.Contains(o, origin)
}
