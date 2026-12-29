import type { HeroStats } from "./types";
import type { HeroId } from "@/types/hero";

/** Steps in a second. The rules always run at this speed, whatever the screen does. */
export const STEPS_PER_SECOND = 60;

/** Full health and full power. */
export const FULL = 100;

/** The size of the arena and how far apart fighters may be, so both stay in view. */
export const ARENA = { width: 1600, wall: 170, maxDistance: 860, startDistance: 420 } as const;

/** How fighters move, in pixels per step. */
export const MOTION = {
  gravity: 0.95,
  /** Heavier gravity for each hit in the air, so juggles end. */
  juggleGravity: 0.09,
  jumpForward: 7.2,
  jumpBack: 6.2,
  friction: 0.82,
  dashSteps: 17,
  backdashSteps: 20,
  backdashSafe: 9,
  landingSteps: 4,
  /** Jumping after an opponent who was launched. */
  leap: 20,
  /** Speed upwards after a hit in the air, so both stay up for the next one. */
  airHold: 6.5,
} as const;

/** How long things last, in steps. */
export const TIMING = {
  intro: 100,
  readyUntil: 62,
  knockout: 170,
  round: 60 * STEPS_PER_SECOND,
  suddenDeath: 30 * STEPS_PER_SECOND,
  down: 26,
  rise: 20,
  /** Nothing can hit a fighter for this long after getting up. */
  riseSafe: 8,
  superFreeze: 34,
  comboShown: 70,
  /** Time between the hits of one attack. */
  betweenHits: 5,
} as const;

/** Rules for damage and power. */
export const COMBAT = {
  /** Share of the damage each further hit of a combo loses. */
  comboLoss: 0.14,
  minShare: 0.22,
  /** Share of the damage a guarded power still does. */
  chip: 0.15,
  guardStun: 0.75,
  guardPush: 1.15,
  powerPerHit: 1.35,
  powerPerHurt: 0.8,
  powerPerGuard: 0.5,
  /** After this many hits a falling fighter can no longer be hit. */
  maxJuggle: 9,
  suddenDeathHealth: 50,
} as const;

/** Freeze on impact, in steps. Both fighters stop, which makes a hit feel heavy. */
export const FREEZE = { light: 5, heavy: 9, power: 10, super: 14 } as const;

/** The bodies of the three heroes. */
export const HERO_STATS: Readonly<Record<HeroId, HeroStats>> = {
  rudro: { walk: 4.4, retreat: 3.4, dash: 15, jump: 19.5, strength: 1.15, reach: 1, tempo: 1.08 },
  tushar: { walk: 4.6, retreat: 3.8, dash: 14.5, jump: 19.5, strength: 1, reach: 1.15, tempo: 1 },
  bijli: { walk: 6, retreat: 5, dash: 18, jump: 21, strength: 0.88, reach: 0.95, tempo: 0.88 },
};
