import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DaysSelect, type Days } from "@/components/days-select";
import { Page } from "@/components/page";
import { QueryView } from "@/components/query-view";
import { StatStrip } from "@/components/stat-strip";
import { TrendCard } from "@/components/trend-card";
import { formatDay, formatTime } from "@/lib/format";

import { HealthCard } from "./health-card";
import { fetchGrowth, fetchLive, type Growth, type Live } from "./overview-api";

/** Milliseconds between two looks at the server. */
const LIVE_EVERY = 5000;
const GROWTH_EVERY = 60_000;

/**
 * Shows what happens right now.
 *
 * @param props - The latest numbers.
 * @param props.live - What the server told.
 * @returns The numbers and the last hour.
 */
function LivePart({ live }: { /** The latest numbers. */ live: Live }) {
  const { online, today, minutes } = live;
  const hour = minutes.map(({ time, ...minute }) => ({ at: formatTime(time), ...minute }));
  return (
    <>
      <StatStrip
        label="Right now"
        stats={[
          { label: "Online players", value: online.players, note: `${String(online.connections)} open games` },
          {
            label: "Fights right now",
            value: online.battles + online.onlineFights,
            note: `${String(online.onlineFights)} online, ${String(online.battles)} against the computer`,
          },
          { label: "Active today", value: today.active, note: "Since midnight, UTC" },
          { label: "New players today", value: today.registrations },
          { label: "Battles today", value: today.battles },
        ]}
      />
      <div className="grid gap-4 xl:grid-cols-[2fr_2fr_1fr]">
        <TrendCard
          title="Players online"
          description="The most at once, for every minute of the last hour"
          kind="lines"
          data={hour}
          series={[["online", "Players"]]}
        />
        <TrendCard
          title="Traffic"
          description="Requests of the game, for every minute of the last hour"
          kind="columns"
          data={hour}
          series={[["requests", "Requests"]]}
        />
        <HealthCard live={live} />
      </div>
    </>
  );
}

/**
 * Shows how the game has grown.
 *
 * @param props - The numbers of the period.
 * @param props.growth - What the server told.
 * @returns The numbers and charts.
 */
function GrowthPart({ growth }: { /** The numbers of the period. */ growth: Growth }) {
  const { totals, registrations, active, battles } = growth;
  const days = growth.days.map(({ day, ...counts }) => ({ at: formatDay(day), ...counts }));
  const before = (previous: number) => `${String(previous)} in the period before`;
  return (
    <>
      <StatStrip
        label="Growth"
        stats={[
          { label: "All players", value: totals.players, note: `${String(totals.blocked)} blocked` },
          {
            label: "New players",
            value: registrations.current,
            change: registrations,
            note: before(registrations.previous),
          },
          { label: "Active players", value: active.current, change: active, note: before(active.previous) },
          { label: "Battles", value: battles.current, change: battles, note: before(battles.previous) },
          {
            label: "Cannot fight",
            value: totals.exhausted,
            note: "Their people need food or care",
          },
        ]}
      />
      <div className="grid gap-4 xl:grid-cols-2">
        <TrendCard
          title="Players"
          description={`Every day. ${String(totals.weekly)} were active in the last 7 days, ${String(totals.monthly)} in the last 30`}
          kind="lines"
          data={days}
          series={[
            ["active", "Active"],
            ["registrations", "New"],
          ]}
        />
        <TrendCard
          title="Battles"
          description="Against the computer, every day"
          kind="columns"
          data={days}
          series={[
            ["battles", "Started"],
            ["wins", "Won by the player"],
          ]}
        />
      </div>
    </>
  );
}

/**
 * Shows how the game is doing: now, and over the last days.
 *
 * @returns The page.
 */
export function OverviewPage() {
  const [days, setDays] = useState<Days>(30);
  const live = useQuery({ queryKey: ["live"], queryFn: fetchLive, refetchInterval: LIVE_EVERY });
  const growth = useQuery({
    queryKey: ["growth", days],
    queryFn: () => fetchGrowth(days),
    refetchInterval: GROWTH_EVERY,
    placeholderData: keepPreviousData,
  });
  return (
    <Page
      title="Overview"
      description="The numbers of this moment are refreshed every 5 seconds."
      actions={
        <span className="flex items-center gap-2 text-sm">
          <span
            aria-hidden
            className={`size-2 rounded-full ${live.isError ? "bg-destructive" : "bg-good"}`}
          />
          {live.isError ? "No connection" : "Live"}
        </span>
      }
    >
      <QueryView query={live}>{(data) => <LivePart live={data} />}</QueryView>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Growth</h2>
        <DaysSelect value={days} onChange={setDays} />
      </div>
      <QueryView query={growth}>{(data) => <GrowthPart growth={data} />}</QueryView>
    </Page>
  );
}
