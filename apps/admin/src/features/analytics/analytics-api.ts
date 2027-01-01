import { send } from "@/lib/api";
import type { Change } from "@/lib/types";

/** One line of a ranking. */
export interface Share {
  /** What it is. Empty when PostHog does not know. */
  name: string;
  /** How often. */
  count: number;
  /** How many different visitors. */
  visitors: number;
}

/** The traffic of a period, as PostHog has counted it. */
export interface Traffic {
  /** Different people. */
  visitors: Change;
  /** Visits. */
  sessions: Change;
  /** Pages that were opened. */
  pageviews: Change;
  /** How long a visit takes on average. */
  sessionSeconds: Change;
  /** How many visits ended on their first page. */
  bouncePercent: Change;
  /** Every day with visitors. */
  days: readonly {
    /** The date. */
    day: string;
    /** Different people. */
    visitors: number;
    /** Visits. */
    sessions: number;
    /** Pages that were opened. */
    pageviews: number;
  }[];
  /** Pages of the game. */
  pages: readonly Share[];
  /** Where visitors come from. */
  sources: readonly Share[];
  /** Countries, as two letters. */
  countries: readonly Share[];
  /** Kinds of devices. */
  devices: readonly Share[];
  /** Browsers. */
  browsers: readonly Share[];
  /** Everything that was reported. */
  events: readonly Share[];
}

/** Who is there right now. */
export interface Visitors {
  /** In the last 5 minutes. */
  visitors: number;
  /** For each of the last 30 minutes, oldest first. */
  minutes: readonly number[];
  /** Where they are. */
  countries: readonly Share[];
}

/**
 * Loads the traffic of a period.
 *
 * @param days - The length of the period.
 * @returns The numbers.
 */
export const fetchTraffic = (days: number): Promise<Traffic> => send("GET", `/analytics?days=${String(days)}`);

/**
 * Loads who is there right now.
 *
 * @returns The numbers.
 */
export const fetchVisitors = (): Promise<Visitors> => send("GET", "/analytics/live");
