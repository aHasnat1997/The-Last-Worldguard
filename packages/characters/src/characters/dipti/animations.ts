import type { EffectColors } from "../../shared/effects/cues";
import { createPoleMoves } from "../../shared/motion/pole-moves";
import { createPosture } from "../../shared/motion/posture";
import type { Adaptations } from "../../shared/motion/retarget";
import type { SourcePose } from "../../shared/motion/source-clip";
import { aim, BROKEN_FALL, LAST_FALL } from "../../shared/motion/weapon-moves";

/** The cross of light floats above the open palm, almost upright. */
const FLOATING = -84;
/** Holds the light in front of the body like a barrier, with the empty hand behind it. */
const BARRIER: Partial<SourcePose> = { yaw: 0.1, b1: 24, b2: -30, a1: 62, a2: -34 };
/** Stands still with bowed head and lifts the light. */
const PRAYER: Partial<SourcePose> = { ph: 172, lean: 2, cu: 0, head: 8, b1: 26, b2: -62, a1: 102, a2: 84 };
/** The same, breathing in. */
const PRAYER_HIGH: Partial<SourcePose> = { ...PRAYER, ph: 174, lean: 0.5, b1: 22, b2: -65 };

/** Stands calm and upright, as drawn, with the rear arm hanging down. */
export const posture = createPosture({
  lift: 15,
  rearArm: { upper: 112, fore: 78, follow: 0.3 },
  busy: new Set([
    "attack_throw",
    "special_attack",
    "ultimate_beam",
    "air_slam",
    "block_reaction",
    "crouch_block",
    "knockdown",
    "death",
    "get_up",
    "victory",
  ]),
  weapon: FLOATING,
});

/**
 * What differs from the shared animations, picture by picture. Dipti strikes
 * with the cross of light like others with a staff.
 */
export const adaptations: Adaptations = {
  ...createPoleMoves({ standing: FLOATING, crouching: FLOATING }),
  attack_rising: aim([FLOATING, -20, -46, -80, -86, -86, -86, -84]),
  air_punch: aim([FLOATING, -120, -60, 24, 32, 34, -20, -70]),
  block_reaction: [BARRIER, BARRIER, BARRIER, BARRIER, BARRIER, BARRIER],
  crouch_block: [BARRIER, BARRIER, BARRIER, BARRIER, BARRIER, BARRIER],
  // Pushes up with the flat hand.
  get_up: {
    1: { a1: 172, a2: 178 },
    2: { a1: 164, a2: 170 },
    3: { a1: 152, a2: 142 },
    4: { a1: 138, a2: 112 },
  },
  knockdown: BROKEN_FALL,
  death: LAST_FALL,
  // Kneels behind the light.
  defeat: {
    3: { b1: 68, b2: 22 },
    4: { b1: 62, b2: 14 },
    5: { b1: 58, b2: 8 },
    6: { b1: 54, b2: 4 },
    7: { ph: 90, b1: 46, b2: 0 },
    8: { ph: 84, b1: 40, b2: -2 },
    9: { ph: 85, b1: 40, b2: -3 },
    10: { ph: 86, b1: 40, b2: -4 },
    11: { ph: 85, b1: 40, b2: -3 },
  },
  victory: {
    4: { ph: 158, lean: 10, cu: 4, head: 2, b1: 60, b2: -10, a1: 102, a2: 70 },
    5: { ph: 168, lean: 4, cu: 1, head: 6, b1: 36, b2: -48, a1: 102, a2: 80 },
    6: PRAYER,
    7: PRAYER,
    8: PRAYER_HIGH,
    9: PRAYER_HIGH,
    10: PRAYER,
    11: PRAYER,
    12: PRAYER_HIGH,
  },
};

/** Pale golden light. */
export const colors: EffectColors = [0x7a5015, 0xf2d27e, 0xfffbe6];
