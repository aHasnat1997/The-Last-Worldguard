import type { Pose } from "./pose";
import type { RigSpec } from "./rig-spec";
import type { EffectColors, EffectCues } from "./shared/effects/cues";

/** Every animation that has been fitted to a character. */
export type AnimationName =
  | "idle"
  | "idle_combat"
  | "walk_forward"
  | "walk_backward"
  | "run"
  | "dash"
  | "backdash"
  | "crouch"
  | "jump_start"
  | "jump_air"
  | "landing"
  | "attack_light"
  | "attack_combo_02"
  | "attack_combo_03"
  | "attack_heavy"
  | "attack_high_kick"
  | "attack_throw"
  | "attack_rising"
  | "attack_rush"
  | "attack_pierce"
  | "attack_slide"
  | "attack_eruption"
  | "crouch_punch"
  | "crouch_kick"
  | "crouch_sweep"
  | "air_punch"
  | "air_kick"
  | "air_slam"
  | "uppercut"
  | "special_attack"
  | "ultimate_attack"
  | "ultimate_beam"
  | "ultimate_wave"
  | "block"
  | "block_reaction"
  | "crouch_block"
  | "hit_reaction"
  | "crouch_hit"
  | "heavy_hit"
  | "knockback"
  | "knockdown"
  | "get_up"
  | "victory"
  | "defeat"
  | "death";

/** What happens at one picture of an animation. */
export type AnimationEventType =
  | "anticipation_start"
  | "charge_start"
  | "roar"
  | "leap"
  | "attack_start"
  | "impact"
  | "projectile_spawn"
  | "attack_end"
  | "launch"
  | "ground_contact"
  | "grounded"
  | "guard_active"
  | "recovery_start"
  | "recovery_end"
  | "hit"
  | "peak";

/** A moment of an animation that something else waits for. */
export interface AnimationEvent {
  /** The picture, starting at 0. */
  frame: number;
  /** What happens. */
  type: AnimationEventType;
}

/** One movement of a character. */
export interface AnimationDefinition {
  /** Pictures in a second, when nothing else sets the pace. */
  fps: number;
  /** Whether it starts again after the last picture. */
  loop: boolean;
  /** After the last picture it goes on from this one, for as long as the state lasts. */
  repeatFrom?: number;
  /** The poses, in order. */
  frames: readonly Pose[];
  /** What happens when, in order. */
  events: readonly AnimationEvent[];
  /** Units of the drawing the body travels forwards in one round, for walks. Negative for backwards. */
  stride?: number;
}

/** A sheet with the pictures of one effect, in rows from left to right. */
export interface EffectDefinition {
  /** The address of the sheet. */
  url: string;
  /** Width of one picture. */
  frameWidth: number;
  /** Height of one picture. */
  frameHeight: number;
  /** How many pictures there are. */
  frameCount: number;
  /** Pictures in a second. */
  fps: number;
  /** Whether it plays until something stops it. */
  loop: boolean;
  /** Whether it takes the colors of the character. Dust looks the same for everyone. */
  isColored: boolean;
  /** The point of a picture that is put in place. */
  originX: number;
  /** The point of a picture that is put in place. */
  originY: number;
}

/** A character: how they look, how they are put together and how they move. */
export interface CharacterDefinition<Id extends string = string> {
  /** Identifies the character. Saved games use it, so it never changes. */
  id: Id;
  /** Pictures for menus. */
  pictures: {
    /** The whole figure. */
    figure: string;
    /** The face. */
    portrait: string;
  };
  /** The character taken apart for animation. */
  rig: {
    /** The address of the sheet with every part. */
    sheet: string;
    /** Where the parts are and how they hang together. */
    spec: RigSpec;
  };
  /** Height when standing, in units of the drawing. */
  height: number;
  /** The movements. */
  animations: Readonly<Record<AnimationName, AnimationDefinition>>;
  /** The effects of the movements. */
  cues: EffectCues;
  /** Movements whose hand or weapon leaves a crescent. */
  trails: ReadonlySet<AnimationName>;
  /** The colors of their effects. The character is never recolored. */
  colors: EffectColors;
}
