import type { AnimationEventType, AnimationName } from "../../types";
import type { EffectId } from "./index";

/**
 * The part of a character an effect sticks to. "Weapon" means the end that
 * strikes, "under" the ground below it, and "ground" the ground below the body.
 */
export type Anchor =
  | "frontFist"
  | "backFist"
  | "frontFoot"
  | "backFoot"
  | "chest"
  | "ground"
  | "weapon"
  | "underWeapon";

/** An effect that belongs to a moment of an animation. */
export interface EffectCue {
  /** The moment. */
  on: AnimationEventType;
  /** The effect. */
  effect: EffectId;
  /** Where it appears. */
  at: Anchor;
  /** Its size. */
  scale: number;
  /** The moment that ends a repeating effect. An interruption ends it too. */
  until?: AnimationEventType;
  /** Shows it behind the fighters. */
  isBehind?: boolean;
}

/** The effects of animations, except those of hits. */
export type EffectCues = Partial<Readonly<Record<AnimationName, readonly EffectCue[]>>>;

const DUST: EffectCue = { on: "ground_contact", effect: "dust", at: "ground", scale: 1.05 };

/** The effects most characters share. */
export const EFFECT_CUES: EffectCues = {
  attack_light: [{ on: "impact", effect: "punch_burst", at: "frontFist", scale: 0.7 }],
  attack_combo_02: [{ on: "impact", effect: "punch_burst", at: "backFist", scale: 1 }],
  attack_combo_03: [{ on: "impact", effect: "punch_burst", at: "backFoot", scale: 1 }],
  attack_high_kick: [{ on: "impact", effect: "punch_burst", at: "backFoot", scale: 1 }],
  attack_throw: [{ on: "impact", effect: "punch_burst", at: "backFist", scale: 0.7 }],
  attack_heavy: [
    { on: "impact", effect: "ground_burst", at: "underWeapon", scale: 1.05 },
    { on: "impact", effect: "dust", at: "underWeapon", scale: 1.25 },
  ],
  crouch_punch: [{ on: "impact", effect: "punch_burst", at: "frontFist", scale: 0.7 }],
  crouch_kick: [{ on: "impact", effect: "punch_burst", at: "frontFoot", scale: 0.7 }],
  crouch_sweep: [{ on: "impact", effect: "dust", at: "backFoot", scale: 1.05 }],
  air_kick: [{ on: "impact", effect: "punch_burst", at: "frontFoot", scale: 1 }],
  landing: [DUST],
  knockdown: [DUST],
  death: [DUST],
  special_attack: [
    { on: "charge_start", effect: "charge_aura", at: "backFist", scale: 1.05, until: "attack_start" },
    { on: "projectile_spawn", effect: "punch_burst", at: "frontFist", scale: 1.1 },
  ],
  attack_pierce: [{ on: "impact", effect: "punch_burst", at: "weapon", scale: 1.1 }],
  attack_slide: [
    { on: "attack_start", effect: "dust", at: "ground", scale: 1.05 },
    { on: "impact", effect: "punch_burst", at: "frontFoot", scale: 1 },
  ],
  attack_eruption: [
    { on: "impact", effect: "ground_burst", at: "underWeapon", scale: 1.05 },
    { on: "impact", effect: "dust", at: "underWeapon", scale: 1.25 },
  ],
  ultimate_wave: [
    { on: "charge_start", effect: "charge_aura", at: "weapon", scale: 1.3, until: "attack_start" },
    { on: "roar", effect: "impact_heavy", at: "chest", scale: 1.5, isBehind: true },
    { on: "impact", effect: "ground_burst", at: "underWeapon", scale: 1.45 },
    { on: "impact", effect: "dust", at: "underWeapon", scale: 2.2 },
  ],
  ultimate_beam: [
    { on: "charge_start", effect: "charge_aura", at: "weapon", scale: 1.3, until: "attack_start" },
    { on: "roar", effect: "impact_heavy", at: "chest", scale: 1.5, isBehind: true },
    { on: "impact", effect: "impact_heavy", at: "weapon", scale: 1.2 },
    { on: "impact", effect: "dust", at: "ground", scale: 1.6 },
  ],
  ultimate_attack: [
    { on: "roar", effect: "impact_heavy", at: "chest", scale: 1.5, isBehind: true },
    { on: "impact", effect: "ground_burst", at: "underWeapon", scale: 1.45 },
    { on: "impact", effect: "impact_heavy", at: "underWeapon", scale: 1.8 },
    { on: "impact", effect: "dust", at: "underWeapon", scale: 2.2 },
  ],
};

const atWeapon = (animation: AnimationName): readonly EffectCue[] =>
  (EFFECT_CUES[animation] ?? []).map((cue) => ({ ...cue, at: "weapon" }));

/** The shared effects for a pole. Its far end strikes and gathers power, not the fist. */
export const POLE_CUES: EffectCues = {
  ...EFFECT_CUES,
  attack_light: atWeapon("attack_light"),
  attack_combo_02: atWeapon("attack_combo_02"),
  crouch_punch: atWeapon("crouch_punch"),
  special_attack: atWeapon("special_attack"),
};

/** The shared effects for characters who glide. Their weapon does the work of the feet. */
export const GLIDE_CUES: EffectCues = {
  ...POLE_CUES,
  attack_combo_03: atWeapon("attack_combo_03"),
  attack_high_kick: atWeapon("attack_high_kick"),
  crouch_kick: atWeapon("crouch_kick"),
  crouch_sweep: [{ on: "impact", effect: "dust", at: "underWeapon", scale: 1.05 }],
  air_kick: atWeapon("air_kick"),
  attack_slide: [
    { on: "attack_start", effect: "dust", at: "ground", scale: 1.05 },
    { on: "impact", effect: "punch_burst", at: "weapon", scale: 1 },
  ],
};

/** The look of the flying shot of a special attack. */
export const PROJECTILE = { effect: "meteor_projectile", scale: 1.1 } as const;

/**
 * Animations whose hand or weapon leaves a crescent. The game draws it along the
 * real path, because every character has another reach.
 */
export const TRAILS: ReadonlySet<AnimationName> = new Set([
  "attack_heavy",
  "attack_rising",
  "air_punch",
  "air_slam",
  "uppercut",
  "ultimate_attack",
  "attack_eruption",
  "ultimate_wave",
]);

/** The shared crescents, and one for the cut with a weapon. */
export const WEAPON_TRAILS: ReadonlySet<AnimationName> = new Set([...TRAILS, "attack_combo_02"]);

/** The same, and one for each cut that replaces a kick. */
export const GLIDE_TRAILS: ReadonlySet<AnimationName> = new Set([
  ...WEAPON_TRAILS,
  "attack_combo_03",
  "attack_high_kick",
  "crouch_sweep",
]);

/** The colors of an effect, from its edge to its middle. */
export type EffectColors = readonly [edge: number, main: number, core: number];

/** The colors the effect sheets are drawn in. */
export const FIRE: EffectColors = [0x8f1f14, 0xff7a1c, 0xfff0b8];
