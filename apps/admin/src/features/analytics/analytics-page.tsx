import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";

import { DaysSelect, type Days } from "@/components/days-select";
import { Page } from "@/components/page";
import { QueryView } from "@/components/query-view";
import { RankCard } from "@/components/rank-card";
import { StatStrip } from "@/components/stat-strip";
import { TrendCard } from "@/components/trend-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { formatCountry, formatDay, formatDuration, formatNumber } from "@/lib/format";

import { fetchTraffic, fetchVisitors, type Share, type Traffic, type Visitors } from "./analytics-api";

/** PostHog limits how often it can be asked, and the server keeps its answers for a minute or more. */
const LIVE_EVERY = 60_000;

/**
 * Gives entries without a name one.
 *
 * @param entries - The ranking.
 * @returns The same ranking.
 */
const named = (entries: readonly Share[]): Share[] =>
  entries.map((entry) => ({ ...entry, name: entry.name === "" ? "Unknown" : entry.name }));

/**
 * Names countries.
 *
 * @param entries - The ranking, with codes.
 * @returns The same ranking, with names.
 */
const countries = (entries: readonly Share[]): Share[] =>
  entries.map((entry) => ({ ...entry, name: formatCountry(entry.name) }));

/**
 * Shows who is there right now.
 *
 * @param props - The latest numbers.
 * @param props.live - What PostHog told.
 * @returns The cards.
 */
function LivePart({ live: { visitors, minutes, countries: places } }: { /** The latest numbers. */ live: Visitors }) {
  return (
    <div className="grid gap-4 xl:grid-cols-[2fr_1fr]">
      <TrendCard
        title={`${formatNumber(visitors)} visitors right now`}
        description="In the last 5 minutes. The chart shows the last 30 minutes"
        kind="columns"
        data={minutes.map((count, index) => ({
          at: index === minutes.length - 1 ? "now" : `${String(minutes.length - 1 - index)} min ago`,
          count,
        }))}
        series={[["count", "Visitors"]]}
      />
      <RankCard title="Countries right now" description="Events of the last 30 minutes" entries={countries(places)} />
    </div>
  );
}

/**
 * Shows the traffic of a period.
 *
 * @param props - The numbers of the period.
 * @param props.traffic - What PostHog told.
 * @returns The numbers and cards.
 */
function TrafficPart({ traffic }: { /** The numbers of the period. */ traffic: Traffic }) {
  const { visitors, sessions, pageviews, sessionSeconds, bouncePercent } = traffic;
  const before = ({ previous }: { /** The number before. */ previous: number }) =>
    `${formatNumber(previous)} in the period before`;
  return (
    <>
      <StatStrip
        label="Traffic"
        stats={[
          { label: "Unique visitors", value: visitors.current, change: visitors, note: before(visitors) },
          { label: "Sessions", value: sessions.current, change: sessions, note: before(sessions) },
          { label: "Page views", value: pageviews.current, change: pageviews, note: before(pageviews) },
          {
            label: "Average session",
            value: formatDuration(sessionSeconds.current),
            change: sessionSeconds,
            note: `${formatDuration(sessionSeconds.previous)} in the period before`,
          },
          {
            label: "Bounce rate",
            value: `${String(bouncePercent.current)}%`,
            change: bouncePercent,
            lessIsBetter: true,
            note: `${String(bouncePercent.previous)}% in the period before`,
          },
        ]}
      />
      <TrendCard
        title="Traffic"
        description="Every day with visitors"
        kind="lines"
        data={traffic.days.map(({ day, ...counts }) => ({ at: formatDay(day), ...counts }))}
        series={[
          ["visitors", "Visitors"],
          ["sessions", "Sessions"],
          ["pageviews", "Page views"],
        ]}
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <RankCard title="Pages" description="Page views" entries={named(traffic.pages)} />
        <RankCard title="Sources" description="Sessions" entries={named(traffic.sources)} />
        <RankCard title="Events" description="How often they happened" entries={named(traffic.events)} />
        <RankCard title="Countries" description="Page views" entries={countries(traffic.countries)} />
        <RankCard title="Devices" description="Page views" entries={named(traffic.devices)} />
        <RankCard title="Browsers" description="Page views" entries={named(traffic.browsers)} />
      </div>
    </>
  );
}

/**
 * Shows what PostHog has counted.
 *
 * @returns The page.
 */
export function AnalyticsPage() {
  const [days, setDays] = useState<Days>(30);
  const traffic = useQuery({
    queryKey: ["analytics", days],
    queryFn: () => fetchTraffic(days),
    placeholderData: keepPreviousData,
  });
  const live = useQuery({ queryKey: ["analytics-live"], queryFn: fetchVisitors, refetchInterval: LIVE_EVERY });

  if (traffic.error instanceof ApiError && traffic.error.code === "not_connected") {
    return (
      <Page title="Analytics">
        <Card className="max-w-xl">
          <CardHeader>
            <CardTitle>PostHog is not connected</CardTitle>
            <CardDescription>
              Connect your PostHog project to see visitors, pages, countries and events here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button nativeButton={false} render={<Link to="/settings" />}>
              Connect PostHog
            </Button>
          </CardContent>
        </Card>
      </Page>
    );
  }
  return (
    <Page
      title="Analytics"
      description="Counted by PostHog. The numbers can be 5 minutes old."
      actions={<DaysSelect value={days} onChange={setDays} />}
    >
      <QueryView query={live}>{(data) => <LivePart live={data} />}</QueryView>
      <QueryView query={traffic}>{(data) => <TrafficPart traffic={data} />}</QueryView>
    </Page>
  );
}
