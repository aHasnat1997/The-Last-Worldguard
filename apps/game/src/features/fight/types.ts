import type { Side } from "@/types/hero";

/** What the interface shows about one fighter. */
export interface FighterStatus {
  /** Remaining health, from 0 to 100. */
  health: number;
  /** Health before the last combo. */
  previousHealth: number;
  /** Power for the super move, from 0 to 100. */
  power: number;
  /** Rounds won so far. */
  roundsWon: number;
}

/** One moment of a fight. */
export interface FightStatus {
  /** The current round, starting at 1. */
  round: number;
  /** Seconds left in the round. */
  secondsLeft: number;
  /** The player's hits in a row. */
  hits: number;
  /** Large text in the middle of the screen, such as "Fight!", or null. */
  message: string | null;
  /** Both fighters. The player is on the left. */
  fighters: Readonly<Record<Side, FighterStatus>>;
}
