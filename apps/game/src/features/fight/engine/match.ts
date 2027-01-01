import { chooseControls, createBrain, type Brain } from "./ai";
import { clashShots, createShot, findStrike, landStrike, stepShot } from "./combat";
import { ARENA, COMBAT, FULL, STEPS_PER_SECOND, TIMING } from "./constants";
import { createFighter, setMode, stepFighter } from "./fighter";
import { NO_CONTROLS, readInput } from "./input";
import { getMove } from "./moves";
import type { Controls, Fighter, FightEvent, Shot } from "./types";
import type { HeroId, Side } from "@/types/hero";
import type { Outcome } from "@/types/match";

/** Rounds a fighter needs to win. */
export const ROUNDS_TO_WIN = 2;
/** The third round decides when each fighter has won once. */
export const SUDDEN_DEATH_ROUND = 3;
/** Half the width of the space a fighter's body takes. */
const BODY_HALF = 78;
/** Higher than this, fighters can pass over each other. */
const PASS_HEIGHT = 190;

/** A whole fight. The engine changes it in every step. */
export interface Match {
  /** Both fighters. */
  fighters: Record<Side, Fighter>;
  /** Every shot on its way. */
  shots: Shot[];
  /** The current round, starting at 1. */
  round: number;
  /** The part of the round. */
  phase: "intro" | "fight" | "knockout" | "over";
  /** Steps spent in this phase. */
  age: number;
  /** Steps left in the round. */
  time: number;
  /** Steps in which everything stands still for a super move. */
  freeze: number;
  /** The winner of the last round, or null after a draw. */
  roundWinner: Side | null;
  /** How the fight ended for the player, who is on the left. */
  outcome: Outcome | null;
  /** The computer opponent. */
  brain: Brain;
  /** Number for the next shot. */
  nextShotId: number;
}

/** What is needed to start a fight. */
export interface MatchOptions {
  /** The hero on each side. The player is on the left. */
  heroes: Readonly<Record<Side, HeroId>>;
  /** How good the opponent is, from 0 to 1. */
  skill: number;
  /** Makes the opponent's choices repeatable. */
  seed: number;
}

/**
 * Creates a fight at the start of its first round.
 *
 * @param options - See {@link MatchOptions}.
 * @returns The fight.
 */
export function createMatch({ heroes, skill, seed }: MatchOptions): Match {
  return {
    fighters: {
      left: createFighter(heroes.left, "left"),
      right: createFighter(heroes.right, "right"),
    },
    shots: [],
    round: 1,
    phase: "intro",
    age: 0,
    time: TIMING.round,
    freeze: 0,
    roundWinner: null,
    outcome: null,
    brain: createBrain(skill, seed),
    nextShotId: 1,
  };
}

/**
 * Puts both fighters back in place for the next round. Power is kept.
 *
 * @param match - The fight.
 */
function startNextRound(match: Match): void {
  match.round += 1;
  const isSuddenDeath = match.round >= SUDDEN_DEATH_ROUND;
  const health = isSuddenDeath ? COMBAT.suddenDeathHealth : FULL;
  for (const side of ["left", "right"] as const) {
    const { heroId, power, roundsWon } = match.fighters[side];
    match.fighters[side] = {
      ...createFighter(heroId, side),
      power,
      roundsWon,
      health,
      healthBefore: health,
    };
  }
  match.shots = [];
  match.phase = "intro";
  match.age = 0;
  match.time = isSuddenDeath ? TIMING.suddenDeath : TIMING.round;
}

/**
 * Ends the round and counts it for the winner.
 *
 * @param match - The fight.
 * @param events - Collects what happened.
 */
function endRound(match: Match, events: FightEvent[]): void {
  const { left, right } = match.fighters;
  match.phase = "knockout";
  match.age = 0;
  match.roundWinner = null;
  if (left.health > right.health) match.roundWinner = "left";
  if (right.health > left.health) match.roundWinner = "right";
  if (match.roundWinner) match.fighters[match.roundWinner].roundsWon += 1;
  events.push({ type: "bell" });
}

/**
 * Starts the next round, or ends the fight when it is decided.
 *
 * @param match - The fight.
 */
function continueMatch(match: Match): void {
  const { left, right } = match.fighters;
  const mostWins = Math.max(left.roundsWon, right.roundsWon);
  // After two rounds a lead is enough, because one of them may have been a draw.
  const isDecided = match.round >= 2 && left.roundsWon !== right.roundsWon;
  if (mostWins >= ROUNDS_TO_WIN || isDecided) {
    match.phase = "over";
    match.age = 0;
    match.outcome = left.roundsWon > right.roundsWon ? "won" : "lost";
  } else {
    startNextRound(match);
  }
}

/**
 * Keeps fighters inside the arena, near each other and out of each other.
 *
 * @param match - The fight.
 * @param before - Where both fighters were at the start of the step.
 */
function keepApart({ fighters: { left, right } }: Match, before: Record<Side, number>): void {
  const passes = [left, right].some(
    ({ mode, moveId, heroId }) =>
      mode === "attack" && moveId && getMove(heroId, moveId).travel?.passes,
  );
  const isLying = left.mode === "down" || right.mode === "down";
  const isAbove = Math.abs(left.y - right.y) > PASS_HEIGHT;
  const overlap = BODY_HALF * 2 - Math.abs(left.x - right.x);
  if (overlap > 0 && !passes && !isLying && !isAbove) {
    const direction = left.x < right.x || (left.x === right.x && left.facing === 1) ? 1 : -1;
    left.x -= (direction * overlap) / 2;
    right.x += (direction * overlap) / 2;
  }

  for (const fighter of [left, right]) {
    const other = fighter === left ? right : left;
    const min = ARENA.wall;
    const max = ARENA.width - ARENA.wall;
    fighter.x = Math.min(max, Math.max(min, fighter.x));
    const isTooFar = Math.abs(fighter.x - other.x) > ARENA.maxDistance;
    const start = before[fighter.side];
    if (isTooFar && Math.abs(start - other.x) < Math.abs(fighter.x - other.x)) fighter.x = start;
  }
  // The wall may have pushed one fighter back into the other.
  const rest = BODY_HALF * 2 - Math.abs(left.x - right.x);
  if (rest > 0 && !passes && !isLying && !isAbove) {
    const [atWall, free] = left.x <= ARENA.wall || left.x >= ARENA.width - ARENA.wall
      ? [left, right]
      : [right, left];
    const away = atWall.x < ARENA.width / 2 ? 1 : -1;
    free.x = atWall.x + away * BODY_HALF * 2;
  }
}

/**
 * Lets attacks and shots connect. Both strikes are found before either is
 * applied, so two attacks in the same step both count.
 *
 * @param match - The fight.
 * @param events - Collects what happened.
 */
function resolveHits(match: Match, events: FightEvent[]): void {
  const { left, right } = match.fighters;
  const fromLeft = findStrike(left, right);
  const fromRight = findStrike(right, left);
  if (fromLeft) landStrike(left, fromLeft, events);
  if (fromRight) landStrike(right, fromRight, events);

  for (const fighter of [left, right]) {
    const shot = createShot(fighter, match.nextShotId);
    if (!shot) continue;
    match.nextShotId += 1;
    match.shots.push(shot);
    events.push({ type: "shot", shot });
  }
  for (const shot of match.shots) {
    const [attacker, target] = shot.side === "left" ? [left, right] : [right, left];
    stepShot(shot, attacker, target, events);
  }
  clashShots(match.shots);
  match.shots = match.shots.filter((shot) => {
    const margin = shot.data.width;
    const isInside = shot.x > -margin && shot.x < ARENA.width + margin;
    if (shot.hitsLeft > 0 && isInside) return true;
    events.push({ type: "shotEnd", shot });
    return false;
  });
}

/**
 * Lets both fighters act for one step.
 *
 * @param match - The fight.
 * @param events - Collects what happened.
 */
function stepFighters(match: Match, events: FightEvent[]): void {
  const { left, right } = match.fighters;
  const before = { left: left.x, right: right.x };
  const hasShot = (side: Side) => match.shots.some((shot) => shot.side === side);
  stepFighter(left, right, hasShot("left"), events);
  stepFighter(right, left, hasShot("right"), events);
  keepApart(match, before);
  if (events.some(({ type }) => type === "super")) match.freeze = TIMING.superFreeze;
}

/**
 * Moves the whole fight forward by one step, a sixtieth of a second.
 *
 * @param match - The fight. It is changed.
 * @param controls - What the player on the left holds.
 * @param rival - What the player on the right holds. The computer plays when left out.
 * @returns What happened, for the picture and the sound.
 */
export function stepMatch(match: Match, controls: Controls, rival?: Controls): FightEvent[] {
  const events: FightEvent[] = [];
  const { left, right } = match.fighters;
  if (match.phase === "over") return events;

  const isFighting = match.phase === "fight";
  readInput(left, isFighting ? controls : NO_CONTROLS);
  const answer = () => rival ?? chooseControls(match.brain, right, left, match.shots);
  readInput(right, isFighting ? answer() : NO_CONTROLS);
  // Buttons pressed while everything stands still wait, so they are not lost.
  if (match.freeze > 0) {
    match.freeze -= 1;
    return events;
  }

  match.age += 1;
  stepFighters(match, events);
  if (match.phase === "intro") {
    if (match.age >= TIMING.intro) {
      match.phase = "fight";
      match.age = 0;
    }
  } else if (match.phase === "fight") {
    resolveHits(match, events);
    match.time -= 1;
    if (left.health <= 0 || right.health <= 0 || match.time <= 0) endRound(match, events);
  } else {
    for (const fighter of [left, right]) {
      const isWinner = match.roundWinner === fighter.side && fighter.mode === "stand";
      if (isWinner && match.age > STEPS_PER_SECOND / 2) setMode(fighter, "victory");
    }
    if (match.age >= TIMING.knockout) continueMatch(match);
  }
  return events;
}
