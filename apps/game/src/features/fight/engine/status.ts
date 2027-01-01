import { HERO_SUMMARIES } from "@/lib/data/heroes";
import type { Side } from "@/types/hero";

import type { FighterStatus, FightStatus } from "../types";

import { FULL, STEPS_PER_SECOND, TIMING } from "./constants";
import { SUDDEN_DEATH_ROUND, type Match } from "./match";
import type { Fighter } from "./types";

/** How long "K.O." is shown before the winner's name. */
const KNOCKOUT_TEXT_STEPS = 75;
/** How long "Fight!" stays after the round has started. */
const FIGHT_TEXT_STEPS = 24;

/**
 * Finds the large text for this moment.
 *
 * @param match - The fight.
 * @returns The text, or null.
 */
function getMessage({ phase, age, round, roundWinner, fighters, time }: Match): string | null {
  if (phase === "intro") {
    if (age >= TIMING.readyUntil) return "Fight!";
    return round >= SUDDEN_DEATH_ROUND ? "Sudden death" : `Round ${String(round)}`;
  }
  if (phase === "fight") return age < FIGHT_TEXT_STEPS && time > 0 ? "Fight!" : null;
  if (phase === "over") return null;
  if (age < KNOCKOUT_TEXT_STEPS) return time > 0 ? "K.O." : "Time over";
  if (!roundWinner) return "Draw";
  const winner = fighters[roundWinner];
  const isPerfect = winner.health >= FULL;
  return isPerfect ? "Perfect!" : `${HERO_SUMMARIES[winner.heroId].name} wins`;
}

/**
 * Reduces a fighter to what the interface shows. Whole numbers keep the
 * interface from updating for changes nobody can see.
 *
 * @param fighter - The fighter.
 * @returns The numbers to show.
 */
function summarize({ health, healthBefore, power, roundsWon }: Fighter): FighterStatus {
  return {
    health: Math.ceil(health),
    previousHealth: Math.ceil(healthBefore),
    power: Math.floor(power),
    roundsWon,
  };
}

/**
 * Reduces a fight to what the interface shows.
 *
 * @param match - The fight.
 * @param own - The side of the player.
 * @returns The status.
 */
export function getStatus(match: Match, own: Side = "left"): FightStatus {
  const { left, right } = match.fighters;
  return {
    round: match.round,
    secondsLeft: Math.ceil(match.time / STEPS_PER_SECOND),
    hits: (own === "left" ? right : left).comboTaken,
    message: getMessage(match),
    fighters: { left: summarize(left), right: summarize(right) },
  };
}
