import { send } from "@/lib/api";
import type { Change } from "@/lib/types";

/** What happened in one minute. */
export interface Minute {
  /** When it began. */
  time: string;
  /** Requests of the game. */
  requests: number;
  /** Requests the server failed to answer. */
  errors: number;
  /** How long an answer took on average, in milliseconds. */
  averageMs: number;
  /** The most players that were connected at once. */
  online: number;
}

/** What happens right now. */
export interface Live {
  /** Who is connected. */
  online: {
    /** Players with an open game. */
    players: number;
    /** Open games. A player can have several. */
    connections: number;
    /** Fights between two players. */
    onlineFights: number;
    /** Battles against the computer. */
    battles: number;
  };
  /** Since midnight in UTC. */
  today: {
    /** Players who were there. */
    active: number;
    /** New accounts. */
    registrations: number;
    /** Battles that were started. */
    battles: number;
  };
  /** How the server feels. */
  health: {
    /** When it started. */
    startedAt: string;
    /** How long the database takes to answer, in milliseconds. */
    databaseMs: number;
    /** Open connections to the database. */
    databaseConnections: number;
    /** Memory of the server. */
    memoryMb: number;
    /** Things the server does at once. */
    goroutines: number;
  };
  /** The last hour, oldest first. */
  minutes: readonly Minute[];
}

/** One day of growth. */
export interface GrowthDay {
  /** The date, in UTC. */
  day: string;
  /** New accounts. */
  registrations: number;
  /** Players who were there. */
  active: number;
  /** Battles that were started. */
  battles: number;
  /** Battles the player won. */
  wins: number;
}

/** How the game has grown. */
export interface Growth {
  /** Every day of the period. */
  days: readonly GrowthDay[];
  /** New accounts. */
  registrations: Change;
  /** Players who were there. */
  active: Change;
  /** Battles that were started. */
  battles: Change;
  /** Everything there is now. */
  totals: {
    /** All accounts. */
    players: number;
    /** All battles. */
    battles: number;
    /** Accounts that an admin has blocked. */
    blocked: number;
    /** Players who cannot fight until they help their people. */
    exhausted: number;
    /** Players of the last 7 days. */
    weekly: number;
    /** Players of the last 30 days. */
    monthly: number;
  };
}

/**
 * Loads what happens right now.
 *
 * @returns The numbers.
 */
export const fetchLive = (): Promise<Live> => send("GET", "/live");

/**
 * Loads how the game has grown.
 *
 * @param days - The length of the period.
 * @returns The numbers.
 */
export const fetchGrowth = (days: number): Promise<Growth> => send("GET", `/growth?days=${String(days)}`);
