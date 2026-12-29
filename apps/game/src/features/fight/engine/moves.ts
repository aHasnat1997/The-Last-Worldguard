import { HERO_STATS } from "./constants";
import type { Move, MoveId } from "./types";
import type { HeroId } from "@/types/hero";

/** The attacks that are chosen by hero. */
type PowerId = "shot" | "rising" | "rush" | "super";

const NORMALS: Readonly<Record<Exclude<MoveId, PowerId>, Move>> = {
  lightPunch: {
    name: "Jab", startup: 5, active: 4, recovery: 9, damage: 4, rank: 0, weight: "light",
    box: { x: 30, y: 215, width: 175, height: 70 }, guard: "any", stun: 17, push: 6,
    travel: { from: 2, to: 8, speed: 2.5 },
  },
  heavyPunch: {
    name: "Cross", startup: 10, active: 5, recovery: 17, damage: 9, rank: 2, weight: "heavy",
    box: { x: 30, y: 200, width: 215, height: 90 }, guard: "any", stun: 24, push: 10,
    travel: { from: 5, to: 14, speed: 5 },
  },
  lightKick: {
    name: "Front kick", startup: 7, active: 4, recovery: 11, damage: 5, rank: 1, weight: "light",
    box: { x: 30, y: 120, width: 195, height: 80 }, guard: "any", stun: 18, push: 7,
    travel: { from: 3, to: 10, speed: 2.5 },
  },
  heavyKick: {
    name: "High kick", startup: 12, active: 6, recovery: 18, damage: 10, rank: 2, weight: "heavy",
    box: { x: 40, y: 190, width: 220, height: 130 }, guard: "any", stun: 25, push: 12,
    travel: { from: 6, to: 16, speed: 4 },
  },
  crouchPunch: {
    name: "Low jab", startup: 5, active: 4, recovery: 9, damage: 4, rank: 0, weight: "light",
    box: { x: 30, y: 110, width: 165, height: 60 }, guard: "any", stun: 17, push: 6,
  },
  uppercut: {
    name: "Uppercut", startup: 9, active: 7, recovery: 21, damage: 10, rank: 2, weight: "heavy",
    box: { x: 20, y: 140, width: 145, height: 250 }, guard: "any", stun: 24, push: 5,
    launch: { x: 3, y: 21 }, travel: { from: 6, to: 14, speed: 4 },
  },
  lowKick: {
    name: "Low kick", startup: 6, active: 4, recovery: 11, damage: 4, rank: 1, weight: "light",
    box: { x: 30, y: 0, width: 185, height: 70 }, guard: "crouching", stun: 17, push: 6,
  },
  sweep: {
    name: "Sweep", startup: 11, active: 6, recovery: 22, damage: 9, rank: 2, weight: "heavy",
    box: { x: 30, y: 0, width: 230, height: 70 }, guard: "crouching", stun: 24, push: 6,
    launch: { x: 4.5, y: 8 }, travel: { from: 5, to: 14, speed: 4 },
  },
  airPunch: {
    name: "Jumping punch", startup: 5, active: 12, recovery: 10, damage: 6, rank: 0, weight: "light",
    box: { x: 10, y: 90, width: 165, height: 120 }, guard: "standing", stun: 21, push: 7,
  },
  airKick: {
    name: "Jumping kick", startup: 7, active: 14, recovery: 10, damage: 9, rank: 2, weight: "heavy",
    box: { x: 10, y: 20, width: 195, height: 130 }, guard: "standing", stun: 25, push: 9,
  },
  airSlam: {
    name: "Falling slam", startup: 7, active: 10, recovery: 14, damage: 9, rank: 2, weight: "heavy",
    box: { x: -20, y: 10, width: 220, height: 250 }, guard: "standing", stun: 25, push: 8,
    launch: { x: 17, y: -26 },
  },
  throw: {
    name: "Throw", startup: 5, active: 3, recovery: 24, damage: 13, rank: 2, weight: "heavy",
    box: { x: 10, y: 100, width: 145, height: 150 }, guard: "none", stun: 24, push: 0,
    launch: { x: 11, y: 11 },
  },
};

const POWERS: Readonly<Record<HeroId, Record<PowerId, Move>>> = {
  rudro: {
    shot: {
      name: "Ember shot", startup: 15, active: 3, recovery: 24, damage: 10, rank: 3, weight: "power",
      box: { x: 0, y: 0, width: 0, height: 0 }, guard: "any", stun: 26, push: 11,
      shot: { speed: 10.5, width: 90, height: 90, altitude: 175, hits: 1 },
    },
    rising: {
      name: "Rising flare", startup: 6, active: 20, recovery: 30, damage: 14, rank: 3, weight: "power",
      box: { x: 0, y: 110, width: 160, height: 330 }, guard: "any", stun: 30, push: 5,
      launch: { x: 5, y: 19 }, travel: { from: 5, to: 24, speed: 4.5, lift: 15 }, invulnerable: 11,
    },
    rush: {
      name: "Comet rush", startup: 14, active: 18, recovery: 20, damage: 13, rank: 3, weight: "power",
      box: { x: -20, y: 60, width: 175, height: 250 }, guard: "any", stun: 28, push: 9,
      launch: { x: 7, y: 11 }, travel: { from: 13, to: 32, speed: 19, passes: true },
    },
    super: {
      name: "Zarok burning", startup: 24, active: 22, recovery: 34, damage: 34, rank: 4,
      weight: "super", box: { x: -20, y: 20, width: 300, height: 360 }, guard: "any", stun: 40,
      push: 14, launch: { x: 14, y: 17 }, travel: { from: 23, to: 46, speed: 25 }, invulnerable: 30,
    },
  },
  tushar: {
    shot: {
      name: "Frost shard", startup: 17, active: 3, recovery: 24, damage: 9, rank: 3, weight: "power",
      box: { x: 0, y: 0, width: 0, height: 0 }, guard: "any", stun: 32, push: 8,
      shot: { speed: 8, width: 110, height: 70, altitude: 205, hits: 1 },
    },
    rising: {
      name: "Glacier fangs", startup: 13, active: 16, recovery: 25, damage: 13, rank: 3,
      weight: "power", box: { x: 50, y: 0, width: 280, height: 330 }, guard: "any", stun: 30, push: 4,
      launch: { x: 2, y: 20 }, invulnerable: 8,
    },
    rush: {
      name: "Avalanche slide", startup: 11, active: 20, recovery: 22, damage: 11, rank: 3,
      weight: "power", box: { x: 10, y: 0, width: 190, height: 110 }, guard: "crouching", stun: 28,
      push: 8, launch: { x: 5, y: 12 }, travel: { from: 9, to: 31, speed: 15 },
    },
    super: {
      name: "Silence of Nivara", startup: 28, active: 6, recovery: 44, damage: 12, rank: 4,
      weight: "super", box: { x: 0, y: 0, width: 0, height: 0 }, guard: "any", stun: 44, push: 9,
      launch: { x: 9, y: 18 }, invulnerable: 34,
      shot: { speed: 15, width: 230, height: 380, altitude: 190, hits: 3 },
    },
  },
  bijli: {
    shot: {
      name: "Spark bolt", startup: 12, active: 3, recovery: 21, damage: 8, rank: 3, weight: "power",
      box: { x: 0, y: 0, width: 0, height: 0 }, guard: "any", stun: 23, push: 8,
      shot: { speed: 16, width: 100, height: 60, altitude: 215, hits: 1 },
    },
    rising: {
      name: "Thunder rise", startup: 5, active: 18, recovery: 27, damage: 4, rank: 3, weight: "power",
      box: { x: -110, y: 40, width: 240, height: 400 }, guard: "any", stun: 28, push: 3, hits: 3,
      launch: { x: 2.5, y: 14 }, travel: { from: 4, to: 20, speed: 2, lift: 16 }, invulnerable: 10,
    },
    rush: {
      name: "Flash step", startup: 9, active: 14, recovery: 16, damage: 11, rank: 3, weight: "power",
      box: { x: -30, y: 60, width: 170, height: 240 }, guard: "any", stun: 30, push: 5,
      launch: { x: 3, y: 13 }, travel: { from: 8, to: 23, speed: 27, passes: true }, invulnerable: 12,
    },
    super: {
      name: "Storm of Tarshan", startup: 28, active: 50, recovery: 28, damage: 5, rank: 4,
      weight: "super", box: { x: 60, y: 130, width: 1100, height: 170 }, guard: "any", stun: 24,
      push: 4, hits: 8, launch: { x: 13, y: 15 }, invulnerable: 34,
    },
  },
};

const NO_REACH_CHANGE: ReadonlySet<MoveId> = new Set(["throw", "shot", "rising", "rush", "super"]);

/**
 * Fits a shared attack to a hero's body.
 *
 * @param heroId - The hero.
 * @param id - The attack.
 * @returns The attack with the hero's speed, reach and strength.
 */
function fitToHero(heroId: HeroId, id: MoveId): Move {
  const { strength, reach, tempo } = HERO_STATS[heroId];
  const isPower = id in POWERS[heroId];
  const base = { ...NORMALS, ...POWERS[heroId] }[id];
  const move = { ...base, damage: base.damage * (isPower ? 1 : strength) };
  if (NO_REACH_CHANGE.has(id)) return move;
  return {
    ...move,
    startup: Math.round(base.startup * tempo),
    recovery: Math.round(base.recovery * tempo),
    box: { ...base.box, width: base.box.width * reach },
  };
}

/** Every attack of every hero. */
const MOVES = new Map<string, Move>();

/**
 * Looks up the rules of an attack.
 *
 * @param heroId - The attacking hero.
 * @param id - The attack.
 * @returns The rules.
 */
export function getMove(heroId: HeroId, id: MoveId): Move {
  const key = `${heroId}/${id}`;
  let move = MOVES.get(key);
  if (!move) {
    move = fitToHero(heroId, id);
    MOVES.set(key, move);
  }
  return move;
}

/**
 * Counts how long an attack takes from start to end.
 *
 * @param move - The attack.
 * @returns Its length in steps.
 */
export function getLength(move: Move): number {
  return move.startup + move.active + move.recovery;
}
