import { FULL } from "./constants";
import { isFree } from "./fighter";
import { NO_CONTROLS } from "./input";
import { getMove } from "./moves";
import type { Control, Controls, Fighter, MoveId, Shot } from "./types";

/** One thing to hold for a while. */
interface PlanStep {
  /** Controls, with "toward" and "away" relative to the opponent. */
  hold: readonly (Control | "toward" | "away")[];
  /** How many steps to hold them. */
  steps: number;
}

type Plan = readonly PlanStep[];

/** The computer opponent's mind. */
export interface Brain {
  /** How good it is, from 0 to 1. */
  skill: number;
  /** The state of its random numbers. */
  seed: number;
  /** What it is doing now. */
  plan: PlanStep[];
  /** The opponent's attack it has already reacted to. */
  answered: string;
  /** How often in a row the opponent has started with the same attack. */
  habit: { moveId: MoveId | null; startedAt: number; count: number };
}

/** Distances between the fighters' middles. */
const RANGE = { throw: 170, close: 230, middle: 330, far: 560 } as const;

/** After this many equal starts in a row the opponent is easy to read. */
const HABIT_COUNT = 3;
const CHAIN_STEPS = 40;

const WAIT: Plan = [{ hold: [], steps: 14 }];
const APPROACH: Plan = [{ hold: ["toward"], steps: 22 }];
const RETREAT: Plan = [{ hold: ["away"], steps: 20 }];
const DASH: Plan = [
  { hold: ["toward"], steps: 3 },
  { hold: [], steps: 3 },
  { hold: ["toward"], steps: 12 },
];
const JUMP_IN: Plan = [
  { hold: ["toward", "up"], steps: 4 },
  { hold: ["toward"], steps: 21 },
  { hold: ["heavyKick"], steps: 3 },
  { hold: [], steps: 14 },
];
const JAB: Plan = [
  { hold: ["lightPunch"], steps: 2 },
  { hold: [], steps: 8 },
];
const COMBO: Plan = [
  { hold: ["lightPunch"], steps: 2 },
  { hold: [], steps: 9 },
  { hold: ["lightKick"], steps: 2 },
  { hold: [], steps: 10 },
  { hold: ["heavyPunch"], steps: 2 },
  { hold: [], steps: 14 },
  { hold: ["toward", "power"], steps: 2 },
  { hold: [], steps: 24 },
];
const TAP: Plan = [
  { hold: ["lightPunch"], steps: 2 },
  { hold: [], steps: 7 },
];
/** The whole chain: ground, launch, air and slam. */
const CHAIN: Plan = Array.from({ length: 9 }, () => TAP).flat();
const LAUNCHER: Plan = [
  { hold: ["down", "heavyPunch"], steps: 3 },
  { hold: [], steps: 14 },
  ...TAP,
  ...TAP,
  ...TAP,
  ...TAP,
];
const SWEEP: Plan = [
  { hold: ["down", "heavyKick"], steps: 4 },
  { hold: [], steps: 24 },
];
const KICK: Plan = [
  { hold: ["heavyKick"], steps: 2 },
  { hold: [], steps: 22 },
];
const THROW: Plan = [
  { hold: ["lightPunch", "lightKick"], steps: 3 },
  { hold: [], steps: 22 },
];
const SHOT: Plan = [
  { hold: ["power"], steps: 2 },
  { hold: [], steps: 34 },
];
const RUSH: Plan = [
  { hold: ["toward", "power"], steps: 2 },
  { hold: [], steps: 34 },
];
const RISING: Plan = [
  { hold: ["down", "power"], steps: 3 },
  { hold: [], steps: 34 },
];
const SUPER: Plan = [
  { hold: ["super"], steps: 2 },
  { hold: [], steps: 50 },
];
const GUARD: Plan = [{ hold: ["away"], steps: 24 }];
const LOW_GUARD: Plan = [{ hold: ["away", "down"], steps: 24 }];
const JUMP_OVER: Plan = [
  { hold: ["toward", "up"], steps: 4 },
  { hold: [], steps: 34 },
];

/**
 * Creates a computer opponent.
 *
 * @param skill - How good it is, from 0 to 1.
 * @param seed - Makes its choices repeatable.
 * @returns The opponent.
 */
export function createBrain(skill: number, seed: number): Brain {
  return { skill, seed, plan: [], answered: "", habit: { moveId: null, startedAt: 0, count: 0 } };
}

/**
 * Draws a repeatable random number (the "mulberry32" method).
 *
 * @param brain - The opponent.
 * @returns A number from 0 up to 1.
 */
function random(brain: Brain): number {
  brain.seed = (brain.seed + 0x6d2b79f5) | 0;
  let value = Math.imul(brain.seed ^ (brain.seed >>> 15), 1 | brain.seed);
  value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
}

/**
 * Picks one option; an option with twice the weight is picked twice as often.
 *
 * @param brain - The opponent.
 * @param options - Weights and plans.
 * @returns The chosen plan.
 */
function pick(brain: Brain, options: readonly (readonly [number, Plan])[]): Plan {
  let rest = random(brain) * options.reduce((sum, [weight]) => sum + weight, 0);
  for (const [weight, plan] of options) {
    rest -= weight;
    if (rest < 0) return plan;
  }
  return WAIT;
}

/**
 * Reacts to an attack or shot of the other fighter, once per attack.
 *
 * @param brain - The opponent.
 * @param self - The fighter it controls.
 * @param enemy - The other fighter.
 * @param shots - Every shot on its way.
 * @returns A plan, or null when there is nothing to react to.
 */
function react(
  brain: Brain,
  self: Fighter,
  enemy: Fighter,
  shots: readonly Shot[],
): Plan | null {
  const distance = Math.abs(self.x - enemy.x);
  const shot = shots.find(({ side }) => side !== self.side);
  if (shot && Math.abs(shot.x - self.x) < shot.data.speed * 26) {
    const name = `shot ${String(shot.id)}`;
    if (brain.answered === name) return null;
    brain.answered = name;
    if (random(brain) > 0.35 + brain.skill * 0.6) return null;
    return shot.moveId === "shot" && random(brain) < 0.35 ? JUMP_OVER : GUARD;
  }

  // People need time to see an attack coming. So does the computer.
  const reactionSteps = 13 - brain.skill * 8;
  if (enemy.mode === "attack" && enemy.moveId && enemy.age >= reactionSteps) {
    const name = `${enemy.moveId} ${String(enemy.input.clock - enemy.age)}`;
    if (brain.answered === name || distance > RANGE.far) return null;
    brain.answered = name;
    if (random(brain) > 0.2 + brain.skill * 0.65) return null;
    return getMove(enemy.heroId, enemy.moveId).guard === "crouching" ? LOW_GUARD : GUARD;
  }

  const isJumpingIn = enemy.mode === "jump" && enemy.vy < 0 && distance < RANGE.middle;
  if (isJumpingIn && brain.answered !== "jump") {
    brain.answered = "jump";
    if (random(brain) < brain.skill * 0.7) return RISING;
    return random(brain) < 0.5 ? GUARD : null;
  }
  if (enemy.mode === "stand") brain.answered = "";
  return null;
}

/**
 * Notices when the opponent keeps starting with the same attack.
 *
 * @param brain - The opponent. It is changed.
 * @param enemy - The other fighter.
 */
function watchHabits({ habit }: Brain, { mode, moveId, age, input }: Fighter): void {
  if (mode !== "attack" || !moveId || age > 1) return;
  const startedAt = input.clock - age;
  if (startedAt - habit.startedAt < 2) return;
  // Attacks that follow a hit are part of a chain, not a new start.
  if (moveId !== habit.moveId && startedAt - habit.startedAt < CHAIN_STEPS) return;
  habit.count = moveId === habit.moveId ? habit.count + 1 : 1;
  habit.moveId = moveId;
  habit.startedAt = startedAt;
}

/**
 * Decides what to do next from the distance between the fighters.
 *
 * @param brain - The opponent.
 * @param self - The fighter it controls.
 * @param enemy - The other fighter.
 * @returns The plan.
 */
function decide(brain: Brain, self: Fighter, enemy: Fighter): Plan {
  const { skill } = brain;
  const distance = Math.abs(self.x - enemy.x);
  if (enemy.mode === "down" || enemy.mode === "rise") {
    return pick(brain, [[3, WAIT], [2, RETREAT], [distance > RANGE.close ? 3 : 0, APPROACH]]);
  }
  const isPredictable = brain.habit.count >= HABIT_COUNT;
  if (isPredictable && distance < RANGE.middle && random(brain) < 0.3 + skill * 0.6) {
    // High punches miss a crouching fighter, and nothing hits a rising one.
    return distance < RANGE.close
      ? pick(brain, [[3, SWEEP], [1.5, RISING], [1, LOW_GUARD]])
      : pick(brain, [[2, SHOT], [1.5, SWEEP], [1, RETREAT]]);
  }
  // Someone who has just been hit expects more of it.
  const pressure = (enemy.mode === "attack" ? 2 : 0) + (self.comboTaken > 0 ? 2 : 0);
  const guardWeight = pressure * (0.4 + skill * 1.6);
  const superWeight = self.power >= FULL ? 1 + skill * 3 : 0;
  if (distance < RANGE.throw) {
    return pick(brain, [
      [2, JAB],
      [1 + skill * 2, COMBO],
      [skill * 2, CHAIN],
      [1 + skill, LAUNCHER],
      [1.4, THROW],
      [guardWeight, GUARD],
      [pressure * skill * 0.5, RISING],
      [1.5, RETREAT],
      [superWeight, SUPER],
      [2 - skill, WAIT],
    ]);
  }
  if (distance < RANGE.close) {
    return pick(brain, [
      [1.5, JAB],
      [1 + skill * 2, COMBO],
      [skill * 2, CHAIN],
      [1.5, SWEEP],
      [guardWeight, GUARD],
      [1.5, KICK],
      [1.2, RETREAT],
      [superWeight, SUPER],
      [2 - skill, WAIT],
      [1, APPROACH],
    ]);
  }
  if (distance < RANGE.middle) {
    return pick(brain, [
      [2.5, APPROACH],
      [1.4, KICK],
      [1.2, RUSH],
      [1.3, JUMP_IN],
      [1, DASH],
      [0.8, SHOT],
      [superWeight, SUPER],
      [1, RETREAT],
      [1.6 - skill, WAIT],
    ]);
  }
  return pick(brain, [
    [3, APPROACH],
    [1.6, SHOT],
    [1.4, DASH],
    [distance < RANGE.far ? 1.2 : 0, JUMP_IN],
    [0.8, RUSH],
    [1.4 - skill, WAIT],
  ]);
}

/**
 * Presses the computer opponent's buttons for one step. It uses the same
 * controls as a player and gets no special treatment.
 *
 * @param brain - The opponent. It is changed.
 * @param self - The fighter it controls.
 * @param enemy - The other fighter.
 * @param shots - Every shot on its way.
 * @returns The controls it holds.
 */
export function chooseControls(
  brain: Brain,
  self: Fighter,
  enemy: Fighter,
  shots: readonly Shot[],
): Controls {
  watchHabits(brain, enemy);
  // Going on hitting a guard only leaves it open.
  if (enemy.mode === "guard" && isFree(self)) brain.plan = [];
  // A guard that has just stopped an attack is held while more may follow.
  const isPressed = self.mode === "guard" && enemy.mode === "attack";
  const isGettingUp =
    self.mode === "stand" && self.stun > 0 && enemy.mode === "attack" && brain.answered !== "rise";
  if (isGettingUp) brain.answered = "rise";
  const isCareful = isGettingUp || (isPressed && brain.plan.length === 0);
  if (isCareful && random(brain) < 0.25 + brain.skill * 0.7) {
    brain.plan = GUARD.map((step) => ({ ...step }));
  }
  const reaction = isFree(self) ? react(brain, self, enemy, shots) : null;
  if (reaction) brain.plan = reaction.map((step) => ({ ...step }));
  if (brain.plan.length === 0) {
    if (!isFree(self)) return NO_CONTROLS;
    brain.plan = decide(brain, self, enemy).map((step) => ({ ...step }));
  }
  const step = brain.plan[0];
  if (!step) return NO_CONTROLS;
  step.steps -= 1;
  if (step.steps <= 0) brain.plan.shift();

  const toward: Control = enemy.x > self.x ? "right" : "left";
  const away: Control = toward === "right" ? "left" : "right";
  const controls = { ...NO_CONTROLS };
  for (const control of step.hold) {
    if (control === "toward") controls[toward] = true;
    else if (control === "away") controls[away] = true;
    else controls[control] = true;
  }
  return controls;
}
