import { CircleCheckIcon, TriangleAlertIcon } from "lucide-react";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDuration, formatNumber } from "@/lib/format";

import type { Live } from "./overview-api";

/** Milliseconds from which the database counts as slow. */
const SLOW_DATABASE = 200;
const SECOND = 1000;

/** Props for {@link HealthCard}. */
export interface HealthCardProps {
  /** The latest numbers. */
  live: Live;
}

/**
 * Shows whether the server works well.
 *
 * @param props - See {@link HealthCardProps}.
 * @returns The card.
 */
export function HealthCard({ live: { health, minutes } }: HealthCardProps) {
  const requests = minutes.reduce((sum, minute) => sum + minute.requests, 0);
  const errors = minutes.reduce((sum, minute) => sum + minute.errors, 0);
  const waiting = minutes.reduce((sum, minute) => sum + minute.requests * minute.averageMs, 0);
  // The last minute tells when these numbers are from.
  const now = new Date(minutes.at(-1)?.time ?? health.startedAt).getTime();
  const uptime = Math.max(0, (now - new Date(health.startedAt).getTime()) / SECOND);
  const problem =
    errors > 0
      ? "Some requests failed in the last hour"
      : health.databaseMs > SLOW_DATABASE
        ? "The database is slow"
        : null;
  const Icon = problem === null ? CircleCheckIcon : TriangleAlertIcon;
  const facts = [
    ["Running for", uptime < 60 ? "under a minute" : formatDuration(uptime)],
    ["Failed requests", `${formatNumber(errors)} of ${formatNumber(requests)}`],
    ["Answer time", requests === 0 ? "–" : `${formatNumber(Math.round(waiting / requests))} ms`],
    ["Database", `${formatNumber(health.databaseMs)} ms`],
    ["DB connections", formatNumber(health.databaseConnections)],
    ["Memory", `${formatNumber(health.memoryMb)} MB`],
  ] as const;
  return (
    <Card>
      <CardHeader>
        <CardTitle>Server health</CardTitle>
        <CardDescription className="flex items-center gap-1.5">
          <Icon aria-hidden className={`size-4 shrink-0 ${problem === null ? "text-good" : "text-destructive"}`} />
          {problem ?? "Everything works"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <dl className="flex flex-col divide-y text-sm">
          {facts.map(([name, value]) => (
            <div key={name} className="flex justify-between gap-3 py-2">
              <dt className="text-muted-foreground">{name}</dt>
              <dd className="tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      </CardContent>
    </Card>
  );
}
