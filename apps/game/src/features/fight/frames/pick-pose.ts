import type { PoseName } from "@The-Last-Worldguard/characters";

import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter, Weight } from "../engine/types";

import { clamp } from "../stage/numbers";
import { getAttackPoses, RETREAT_CYCLE, VICTORY, WALK_CYCLE } from "./pose-table";

/** The strike is held a little longer than it hits, so that the eye can catch it. */
const HOLD_STEPS = 3;
/** The drawing of a hit stays this long, even if the attack could hit no longer. */
const HIT_STEPS = 8;
/** Slower than this, a jump is near its highest point. */
const TOP_SPEED = 7;
const LAND_STEPS = 7;
/** Steps in a change of height, such as crouching down. */
const BEND_STEPS = 3;
/** Pixels of the arena that each drawing of a step covers. */
const STEP_LENGTH = 46;
const VICTORY_STEPS = 8;
/** When the hero salutes before the first blow. */
const SALUTE = { from: 14, to: 72 } as const;
const FLINCH_STEPS = 9;
const CRASH_STEPS = 7;
const RISE_STEPS = 13;
/** The run, the full dash and the stop. */
const DASH = { run: 3, brake: 13 } as const;
const BACKDASH_STEPS = 15;
/** A hero swings the staff for the whole time that a super move holds the fight. */
const GATHER_STEPS = 34;

/** What the drawing depends on besides the rules. */
export interface PoseMemory {
  /** Pixels walked since the hero started to walk. */
  walked: number;
  /** Steps since the last landing. */
  sinceLanding: number;
  /** The last blow the hero took. */
  blow: Weight;
  /** Steps in which everything else has stood still for this fighter's super move, or 0. */
  alone: number;
  /** Whether the fighter has lost the round. */
  isBeaten: boolean;
  /** Steps since the round was announced, or null once it has begun. */
  intro: number | null;
}

/**
 * Picks from drawings that share a stretch of time equally.
 *
 * @param poses - The drawings.
 * @param share - How much of the time has passed, from 0 to 1.
 * @returns The drawing.
 */
function spread(poses: readonly PoseName[], share: number): PoseName {
  const index = clamp(Math.floor(share * poses.length), 0, poses.length - 1);
  return poses[index] ?? "idle";
}

/**
 * Picks the drawing of a jump by its speed, so that it fits every height.
 *
 * @param speed - The speed upwards.
 * @returns The drawing.
 */
function pickJump(speed: number): PoseName {
  if (speed > TOP_SPEED) return "jump_up";
  return speed > -TOP_SPEED ? "jump_top" : "jump_fall";
}

/**
 * Picks the drawing of an attack. The strike appears exactly in the step in
 * which the rules let it hit.
 *
 * @param fighter - The attacker.
 * @param alone - See {@link PoseMemory}.
 * @returns The drawing.
 */
function pickAttack(fighter: Fighter, alone: number): PoseName {
  const { heroId, moveId, age, landed, landedAt, y, vy } = fighter;
  if (!moveId) return "stance";
  const { startup, active, recovery } = getMove(heroId, moveId);
  const { gather, windup, strike, hit, recover } = getAttackPoses(moveId, HERO_KITS[heroId].style);
  if (gather && alone > 0) return spread(gather, alone / GATHER_STEPS);
  if (age < startup) return spread(windup, age / startup);
  if (hit && landed > 0 && age < landedAt + HIT_STEPS) return hit;
  const end = startup + active;
  if (age < end) return spread(strike, (age - startup) / active);
  if (age < end + HOLD_STEPS) return strike.at(-1) ?? "stance";
  if (y > 0) return pickJump(vy);
  return spread(recover, (age - end - HOLD_STEPS) / (recovery - HOLD_STEPS));
}

/**
 * Picks the drawing of a fighter who stands.
 *
 * @param age - Steps spent standing.
 * @param memory - See {@link PoseMemory}.
 * @returns The drawing.
 */
function pickStand(age: number, { sinceLanding, isBeaten, intro }: PoseMemory): PoseName {
  if (isBeaten) return "tired";
  if (intro !== null) return intro >= SALUTE.from && intro < SALUTE.to ? "intro" : "idle";
  if (sinceLanding < LAND_STEPS) return "land";
  return age < BEND_STEPS ? "stance" : "idle";
}

/**
 * Picks the drawing that shows what a fighter is doing. It has no memory of
 * its own, so the same moment always looks the same.
 *
 * @param fighter - The fighter.
 * @param memory - See {@link PoseMemory}.
 * @returns The drawing's name.
 */
export function pickPose(fighter: Fighter, memory: PoseMemory): PoseName {
  const { mode, age, isLow, vy, health } = fighter;
  const { walked, blow, alone } = memory;
  switch (mode) {
    case "stand":
      return pickStand(age, memory);
    case "walk":
      return spread(WALK_CYCLE, (walked / (STEP_LENGTH * WALK_CYCLE.length)) % 1);
    case "retreat":
      return spread(RETREAT_CYCLE, (walked / (STEP_LENGTH * RETREAT_CYCLE.length)) % 1);
    case "crouch":
      return age < BEND_STEPS ? "stance" : "crouch";
    case "jump":
      return pickJump(vy);
    case "dash":
      if (age < DASH.run) return "run";
      return age < DASH.brake ? "dash" : "brake";
    case "backdash":
      return age < BACKDASH_STEPS ? "backdash" : "stance";
    case "attack":
      return pickAttack(fighter, alone);
    case "guard":
      return isLow ? "guard_low" : "guard";
    case "hurt":
      if (isLow) return "kneel";
      if (blow === "light") return "flinch";
      return blow === "heavy" && age < FLINCH_STEPS ? "flinch_hard" : "recoil";
    case "launched":
      return vy > 0 ? "thrown" : "tumble";
    case "down":
      if (age < CRASH_STEPS) return "crash";
      return health > 0 ? "lying" : "beaten";
    case "rise":
      return age < RISE_STEPS ? "kneel" : "stance";
    case "victory":
      return VICTORY[Math.min(Math.floor(age / VICTORY_STEPS), VICTORY.length - 1)] ?? "idle";
  }
}
