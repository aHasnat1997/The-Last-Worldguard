import type { Adaptations, Posture } from "./retarget";
import type { SourcePose } from "./source-clip";
import {
  BROKEN_FALL,
  DRAWN_THRUST,
  LAST_FALL,
  OVERHEAD_CUT,
  UPWARD_SWING,
} from "./weapon-moves";

/** Holds the blade upright between the face and the blow, with the empty hand behind it. */
const GUARD: Partial<SourcePose> = { b1: 36, b2: -94, a1: 44, a2: -62 };
/** The guard in each picture, pushed back by the blow. */
const GUARDING: readonly Partial<SourcePose>[] = [
  { ...GUARD, b1: 28 },
  { ...GUARD, b2: -100 },
  { ...GUARD, b2: -98 },
  GUARD,
  { ...GUARD, b2: -90 },
  { ...GUARD, b1: 40, b2: -84 },
];

/**
 * What a character with a sword in the leading hand does differently, picture
 * by picture. The blade never swings below the hand, where it would meet the ground.
 */
export const SWORD_MOVES: Adaptations = {
  attack_combo_02: OVERHEAD_CUT,
  uppercut: UPWARD_SWING,
  special_attack: DRAWN_THRUST,
  // The long blade meets the ground before a fist would.
  ultimate_attack: {
    19: { b1: 24, b2: 30 },
    20: { b1: 22, b2: 28 },
    21: { b1: 24, b2: 30 },
    22: { b1: 24, b2: 30 },
    23: { b1: 24, b2: 30 },
  },
  block_reaction: GUARDING,
  crouch_block: GUARDING,
  knockdown: BROKEN_FALL,
  death: LAST_FALL,
};

/** The bent arm drops to this place, so that the hand does not cover the face. */
const LOW_HAND = { upper: 76, fore: -18 };

const toShare = (value: number, from: number, to: number): number =>
  Math.min(1, Math.max(0, (value - from) / (to - from)));

/**
 * Creates the posture of a character whose sword hand would cover their face.
 * The hand stays in front of the chest, and the blade keeps its direction.
 *
 * @param held - The angle at which the drawing holds the sword, as in the rig.
 * @returns The posture.
 */
export function lowerHand(held: number): Posture {
  return (pose) => {
    const { b1, b2, weapon = b2 + held } = pose;
    const bent = toShare(b1, 25, 50) * toShare(-b2, 10, 50);
    return {
      ...pose,
      b1: b1 + (LOW_HAND.upper - b1) * bent,
      b2: b2 + (LOW_HAND.fore - b2) * bent,
      weapon,
    };
  };
}

/** Holds the blade upright in front of the body, with the empty hand behind it. */
const LOW_GUARD: Partial<SourcePose> = { b1: 48, b2: -30, a1: 60, a2: -50, weapon: -100 };
/** The low guard in each picture, pushed back by the blow. */
const LOW_GUARDING: readonly Partial<SourcePose>[] = [
  { ...LOW_GUARD, b1: 42 },
  { ...LOW_GUARD, weapon: -108 },
  { ...LOW_GUARD, weapon: -106 },
  LOW_GUARD,
  { ...LOW_GUARD, weapon: -96 },
  { ...LOW_GUARD, b1: 52, weapon: -90 },
];

/** {@link SWORD_MOVES} for characters with a lowered hand. */
export const LOW_SWORD_MOVES: Adaptations = {
  ...SWORD_MOVES,
  block_reaction: LOW_GUARDING,
  crouch_block: LOW_GUARDING,
};
