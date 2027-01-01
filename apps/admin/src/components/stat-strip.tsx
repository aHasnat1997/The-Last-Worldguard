import { ArrowDownRightIcon, ArrowUpRightIcon, MinusIcon } from "lucide-react";

import { formatShort } from "@/lib/format";
import type { Change } from "@/lib/types";

const PERCENT = 100;

/** One number of a {@link StatStrip}. */
export interface Stat {
  /** What it counts. */
  label: string;
  /** The number. */
  value: number | string;
  /** More about it, below the number. */
  note?: string;
  /** Compares it with the period before. */
  change?: Change;
  /** Whether less is better. */
  lessIsBetter?: boolean;
}

/** Props for {@link Trend}. */
interface TrendProps {
  /** The two numbers. */
  change: Change;
  /** Whether less is better. */
  lessIsBetter: boolean;
}

/**
 * Shows how much a number has grown or shrunk.
 *
 * @param props - See {@link TrendProps}.
 * @returns A badge, or nothing when there is nothing to compare with.
 */
function Trend({ change: { current, previous }, lessIsBetter }: TrendProps) {
  if (previous === 0) return null;
  const percent = Math.round(((current - previous) / previous) * PERCENT);
  const Icon = percent === 0 ? MinusIcon : percent > 0 ? ArrowUpRightIcon : ArrowDownRightIcon;
  const isGood = percent > 0 !== lessIsBetter;
  const color =
    percent === 0
      ? "bg-muted text-muted-foreground"
      : isGood
        ? "bg-good/15 text-good"
        : "bg-destructive/15 text-destructive";
  return (
    <span className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${color}`}>
      <Icon className="size-3" aria-hidden />
      <span className="sr-only">{percent < 0 ? "down" : "up"}</span>
      {Math.abs(percent)}%
    </span>
  );
}

/** Props for {@link StatStrip}. */
export interface StatStripProps {
  /** Names the group for screen readers. */
  label: string;
  /** The numbers. */
  stats: readonly Stat[];
}

/**
 * Shows the most important numbers in one row.
 *
 * @param props - See {@link StatStripProps}.
 * @returns The numbers.
 */
export function StatStrip({ label, stats }: StatStripProps) {
  return (
    <dl
      aria-label={label}
      // The gaps are the lines between the numbers, however many fit into a row.
      className="grid grid-cols-[repeat(auto-fit,minmax(11rem,1fr))] gap-px overflow-hidden rounded-xl border bg-border"
    >
      {stats.map(({ label: name, value, note, change, lessIsBetter = false }) => (
        <div key={name} className="flex flex-col gap-2 bg-card p-4">
          <dt className="text-sm text-muted-foreground">{name}</dt>
          <dd className="flex flex-col gap-1">
            <span className="flex items-center justify-between gap-2">
              <span className="text-2xl font-medium">
                {typeof value === "number" ? formatShort(value) : value}
              </span>
              {change && <Trend change={change} lessIsBetter={lessIsBetter} />}
            </span>
            {note !== undefined && <span className="text-xs text-muted-foreground">{note}</span>}
          </dd>
        </div>
      ))}
    </dl>
  );
}
