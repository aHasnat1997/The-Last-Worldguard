// Package posthog reads the results of a PostHog project.
package posthog

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"net/http"
	"time"
)

const (
	patience = 30 * time.Second
	// maxAnswer is far more than any of the queries here returns.
	maxAnswer = 4 << 20
)

// Reasons why PostHog gives no results.
var (
	ErrKey         = errors.New("PostHog refuses the personal API key")
	ErrProject     = errors.New("PostHog does not know the project")
	ErrBusy        = errors.New("PostHog allows no more queries right now")
	ErrUnreachable = errors.New("PostHog does not answer")
)

// appHosts answer queries. Only these, so that nobody can make the server send
// its key to another address.
var appHosts = map[string]string{"us": "https://us.posthog.com", "eu": "https://eu.posthog.com"}

// CaptureHost is where the game sends its events, or empty for an unknown region.
func CaptureHost(region string) string {
	if _, ok := appHosts[region]; !ok {
		return ""
	}
	return "https://" + region + ".i.posthog.com"
}

// Client asks one project.
type Client struct {
	// Host is set by tests. Otherwise it follows from the region.
	Host      string
	Region    string
	ProjectID string
	Key       string
}

// Row is one line of a result.
type Row []any

// Text reads a column. Missing values are empty.
func (r Row) Text(column int) string {
	if column >= len(r) || r[column] == nil {
		return ""
	}
	return fmt.Sprint(r[column])
}

// Number reads a column. Missing values are 0.
func (r Row) Number(column int) float64 {
	if column >= len(r) {
		return 0
	}
	number, _ := r[column].(float64)
	return number
}

var httpClient = &http.Client{
	Timeout: patience,
	// The key must not follow a redirect to somewhere else.
	CheckRedirect: func(*http.Request, []*http.Request) error { return http.ErrUseLastResponse },
}

// Query runs a query in HogQL, the SQL of PostHog.
func (c Client) Query(ctx context.Context, query string) ([]Row, error) {
	host := c.Host
	if host == "" {
		host = appHosts[c.Region]
	}
	body, err := json.Marshal(map[string]any{
		"name":  "worldguard dashboard",
		"query": map[string]string{"kind": "HogQLQuery", "query": query},
	})
	if err != nil {
		return nil, err
	}
	address := host + "/api/projects/" + c.ProjectID + "/query/"
	request, err := http.NewRequestWithContext(ctx, http.MethodPost, address, bytes.NewReader(body))
	if err != nil {
		return nil, err
	}
	request.Header.Set("Authorization", "Bearer "+c.Key)
	request.Header.Set("Content-Type", "application/json")
	response, err := httpClient.Do(request)
	if err != nil {
		return nil, fmt.Errorf("%w: %w", ErrUnreachable, err)
	}
	defer func() { _ = response.Body.Close() }()
	content, err := io.ReadAll(io.LimitReader(response.Body, maxAnswer))
	if err != nil {
		return nil, fmt.Errorf("%w: %w", ErrUnreachable, err)
	}
	switch response.StatusCode {
	case http.StatusOK:
	case http.StatusUnauthorized, http.StatusForbidden:
		return nil, ErrKey
	case http.StatusNotFound:
		return nil, ErrProject
	case http.StatusTooManyRequests:
		return nil, ErrBusy
	default:
		return nil, fmt.Errorf("PostHog answered %d: %.300s", response.StatusCode, content)
	}
	var answer struct {
		Results []Row `json:"results"`
	}
	if err := json.Unmarshal(content, &answer); err != nil {
		return nil, fmt.Errorf("read the answer of PostHog: %w", err)
	}
	return answer.Results, nil
}
