import type { AnimationName, ImpactKind } from "@The-Last-Worldguard/characters";

import { HERO_KITS, type FightStyle } from "../engine/hero-kits";
import type { Mode, MoveId, Weight } from "../engine/types";
import type { HeroId } from "@/types/hero";

import type { Feel } from "./springs";

/** The animation of each state that has only one. The others are below. */
export const MODE_CLIPS = {
  walk: "walk_forward",
  retreat: "walk_backward",
  crouch: "crouch",
  jump: "jump_air",
  dash: "dash",
  backdash: "backdash",
  guard: "block_reaction",
  rise: "get_up",
  victory: "victory",
} as const satisfies Partial<Record<Mode, AnimationName>>;

/** The animations of a fighter who stands: ready, just landed, or beaten when the time is up. */
export const STAND_CLIPS = {
  ready: "idle",
  landing: "landing",
  beaten: "defeat",
} as const satisfies Record<string, AnimationName>;

/** The animations of a fighter in the air or on the ground after a strong blow. */
export const FALL_CLIPS = {
  alive: "knockdown",
  beaten: "death",
} as const satisfies Record<string, AnimationName>;

/** The reactions of a fighter who crouches. */
export const LOW_CLIPS = {
  hurt: "crouch_hit",
  guard: "crouch_block",
} as const satisfies Record<string, AnimationName>;

/** The animation of each attack, unless the style has its own. */
const MOVE_CLIPS: Readonly<Record<MoveId, AnimationName>> = {
  lightPunch: "attack_light",
  heavyPunch: "attack_combo_02",
  lightKick: "attack_combo_03",
  heavyKick: "attack_high_kick",
  crouchPunch: "crouch_punch",
  uppercut: "uppercut",
  lowKick: "crouch_kick",
  sweep: "crouch_sweep",
  airPunch: "air_punch",
  airKick: "air_kick",
  airSlam: "air_slam",
  throw: "attack_throw",
  shot: "special_attack",
  rising: "attack_rising",
  rush: "attack_rush",
  super: "ultimate_attack",
};

/** Powers that move differently in some styles. */
const STYLE_CLIPS: Partial<Readonly<Record<FightStyle, Partial<Record<MoveId, AnimationName>>>>> = {
  storm: { rush: "attack_pierce", super: "ultimate_beam" },
  ice: { rush: "attack_slide", rising: "attack_eruption", super: "ultimate_wave" },
};

/**
 * Finds the animation of an attack.
 *
 * @param heroId - Who attacks.
 * @param moveId - The attack.
 * @returns The animation.
 */
export function getMoveClip(heroId: HeroId, moveId: MoveId): AnimationName {
  return STYLE_CLIPS[HERO_KITS[heroId].style]?.[moveId] ?? MOVE_CLIPS[moveId];
}

/** How the hits of each attack feel. */
export const MOVE_IMPACTS: Readonly<Record<MoveId, ImpactKind>> = {
  lightPunch: "light",
  heavyPunch: "cross",
  lightKick: "lightKick",
  heavyKick: "kick",
  crouchPunch: "light",
  uppercut: "uppercut",
  lowKick: "light",
  sweep: "kick",
  airPunch: "light",
  airKick: "kick",
  airSlam: "slam",
  throw: "kick",
  shot: "special",
  rising: "uppercut",
  rush: "special",
  super: "ultimate",
};

/** The reaction to each kind of blow, for fighters who stand. */
export const HURT_CLIPS: Readonly<Record<Weight, AnimationName>> = {
  light: "hit_reaction",
  heavy: "heavy_hit",
  power: "knockback",
  super: "knockback",
};

/** Blows and strikes allow no delay. */
export const QUICK_BLEND: Feel = { speed: 1.3, firmness: 1 };

/** How the body gets from its last pose into an animation, if not with {@link QUICK_BLEND}. */
export const BLENDS: Partial<Readonly<Record<AnimationName, Feel>>> = {
  idle: { speed: 0.42, firmness: 0.75 },
  walk_forward: { speed: 0.4, firmness: 0.9 },
  walk_backward: { speed: 0.4, firmness: 0.9 },
  crouch: { speed: 0.6, firmness: 0.85 },
  jump_air: { speed: 0.6, firmness: 0.85 },
  dash: { speed: 0.8, firmness: 0.9 },
  backdash: { speed: 0.8, firmness: 0.9 },
  landing: { speed: 0.9, firmness: 0.9 },
  hit_reaction: { speed: 1.1, firmness: 0.9 },
  crouch_hit: { speed: 1.1, firmness: 0.9 },
  knockdown: { speed: 0.8, firmness: 0.9 },
  death: { speed: 0.8, firmness: 0.9 },
  get_up: { speed: 0.6, firmness: 0.9 },
  victory: { speed: 0.35, firmness: 0.85 },
  defeat: { speed: 0.35, firmness: 0.85 },
};
