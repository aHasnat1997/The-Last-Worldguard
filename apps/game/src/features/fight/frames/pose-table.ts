import type { PoseName } from "@The-Last-Worldguard/characters";

import type { FightStyle } from "../engine/hero-kits";
import type { MoveId } from "../engine/types";

/** The drawings of one attack. The rules decide when each part starts. */
export interface AttackPoses {
  /** Shown while time stands still for a super move. */
  gather?: readonly PoseName[];
  /** Drawing back, spread over the steps before it can hit. */
  windup: readonly PoseName[];
  /** Spread over the steps in which it can hit. The first one appears in the step that hits. */
  strike: readonly PoseName[];
  /** Shown instead of the strike once it has connected. */
  hit?: PoseName;
  /** Spread over the steps afterwards. */
  recover: readonly PoseName[];
}

/** The super move is the only attack that looks different in each style. */
const SUPERS: Readonly<Record<FightStyle, AttackPoses>> = {
  fire: {
    gather: ["charge", "burst_load"],
    windup: ["burst_load"],
    strike: ["burst_leap", "burst_dive"],
    hit: "burst",
    recover: ["burst", "slam_end", "stance"],
  },
  ice: {
    gather: ["charge", "burst_load"],
    windup: ["burst_load"],
    strike: ["slam"],
    recover: ["slam", "slam_end", "stance"],
  },
  storm: {
    gather: ["charge"],
    windup: ["shot_load"],
    strike: ["thrust"],
    recover: ["thrust", "cross_end", "stance"],
  },
};

/** Ice breaks out of the ground ahead while the hero stays on their feet. The other styles leap. */
const ICE_RISING: AttackPoses = {
  windup: ["crouch", "leap_top"],
  strike: ["slam"],
  recover: ["slam_end", "stance"],
};

const ATTACKS: Readonly<Record<Exclude<MoveId, "super">, AttackPoses>> = {
  lightPunch: { windup: ["jab_load"], strike: ["jab_reach"], hit: "jab_hit", recover: ["jab_ready"] },
  heavyPunch: {
    windup: ["stance", "cross_load"],
    strike: ["cross_hit"],
    recover: ["cross_follow", "cross_end", "stance"],
  },
  lightKick: {
    windup: ["front_load", "front_lift"],
    strike: ["front_kick"],
    recover: ["front_end", "stance"],
  },
  heavyKick: {
    windup: ["high_load", "high_turn"],
    strike: ["high_kick"],
    recover: ["high_end", "stance"],
  },
  crouchPunch: { windup: ["crouch"], strike: ["low_cut"], recover: ["crouch"] },
  uppercut: { windup: ["crouch"], strike: ["uppercut"], recover: ["uppercut", "stance"] },
  lowKick: { windup: ["crouch"], strike: ["sweep"], recover: ["crouch"] },
  sweep: { windup: ["crouch", "high_load"], strike: ["sweep"], recover: ["high_end", "crouch"] },
  airPunch: { windup: ["jump_top"], strike: ["air_punch"], recover: ["jump_fall"] },
  airKick: { windup: ["jump_up"], strike: ["air_kick"], recover: ["jump_fall"] },
  airSlam: { windup: ["leap_top"], strike: ["dive"], recover: ["dive", "jump_fall"] },
  throw: { windup: ["grab"], strike: ["grab"], hit: "toss", recover: ["grab", "stance"] },
  shot: { windup: ["shot_load"], strike: ["shot"], recover: ["cross_end", "stance"] },
  rising: { windup: ["crouch"], strike: ["rise_cut", "leap", "leap_top"], recover: ["land", "stance"] },
  rush: { windup: ["ram_load"], strike: ["ram"], hit: "ram_hit", recover: ["ram_end", "stance"] },
};

/**
 * Finds the drawings of an attack.
 *
 * @param moveId - The attack.
 * @param style - The hero's set of powers.
 * @returns The drawings.
 */
export function getAttackPoses(moveId: MoveId, style: FightStyle): AttackPoses {
  if (moveId === "super") return SUPERS[style];
  return moveId === "rising" && style === "ice" ? ICE_RISING : ATTACKS[moveId];
}

/** One double step: one foot, together, the other foot, together. */
export const WALK_CYCLE = ["walk", "idle", "walk_far", "idle"] as const satisfies readonly PoseName[];
/** Small steps backwards, with the guard almost up. */
export const RETREAT_CYCLE = ["retreat", "stance"] as const satisfies readonly PoseName[];
/** The celebration. The last drawing stays. */
export const VICTORY = [
  "win_0",
  "win_1",
  "win_2",
  "win_3",
  "win_4",
  "win_5",
  "win_6",
  "win_7",
] as const satisfies readonly PoseName[];
