import type { EffectColors } from "../../shared/effects/cues";
import type { Adaptations, Posture } from "../../shared/motion/retarget";
import type { SourcePose } from "../../shared/motion/source-clip";
import { LOW_SWORD_MOVES, lowerHand } from "../../shared/motion/sword-moves";

/** Plates and gown keep the body this far above the ground when she lies on her back. */
const PLATES = 36;
/** Her shoulders sink by this many degrees until their plate touches the ground. */
const SINK = 12;
/** Between these angles the body passes from standing to lying. */
const LYING = { from: 35, to: 85 };

const holdSword = lowerHand(-12);

/**
 * Holds the sword in front of the chest instead of the face, and rests on the plates after a fall.
 *
 * @param pose - The shared pose.
 * @param name - The animation it belongs to.
 * @returns Her pose.
 */
export const posture: Posture = (pose, name) => {
  const share = (-pose.lean - LYING.from) / (LYING.to - LYING.from);
  const lying = Math.min(1, Math.max(0, share));
  return holdSword({ ...pose, ph: pose.ph + PLATES * lying, lean: pose.lean - SINK * lying }, name);
};

/** Kneels behind the sword, which stands on its point, with both hands on it. */
const KNEEL: Partial<SourcePose> = {
  px: 0, ph: 104, lean: 20, cu: 12, head: 2, b1: 56, b2: 18, weapon: 84, a1: 62, a2: 14,
};
/** Greets with the blade upright in front of the face. */
const SALUTE: Partial<SourcePose> = {
  px: 0, ph: 162, lean: 2, cu: 0, head: 0, yaw: 0.3, shr: -4, b1: 48, b2: -30, weapon: -92, a1: 116, a2: 70,
};
/** Stands as in her drawing: the sword low behind her, the other hand open. */
const REGAL: Partial<SourcePose> = {
  px: -4, ph: 161, lean: 3, cu: -2, head: 2, yaw: 0.45, shr: -3, b1: 118, b2: 126, weapon: 81, a1: 78, a2: 62,
};
/** The same, breathing in. */
const REGAL_HIGH: Partial<SourcePose> = { ...REGAL, ph: 163, lean: 1.5, shr: -7, b2: 124, a2: 59 };

/** What differs from the shared animations, picture by picture. */
export const adaptations: Adaptations = {
  ...LOW_SWORD_MOVES,
  defeat: {
    3: { ph: 140, b1: 66, b2: 0, weapon: 40, a1: 92, a2: 30 },
    4: { ph: 126, b1: 60, b2: 10, weapon: 66, a1: 78, a2: 22 },
    5: { ...KNEEL, ph: 114 },
    6: KNEEL,
    7: KNEEL,
    8: KNEEL,
    9: { ...KNEEL, ph: 105, lean: 19 },
    10: { ...KNEEL, ph: 105.5, lean: 18.5 },
    11: { ...KNEEL, ph: 105, lean: 19 },
  },
  victory: {
    2: { ...SALUTE, ph: 152, lean: 6 },
    3: SALUTE,
    4: SALUTE,
    5: { ...SALUTE, ph: 163, lean: 0 },
    6: { ...SALUTE, b1: 84, b2: 40, weapon: 0, a1: 100, a2: 66 },
    7: REGAL,
    8: REGAL,
    9: REGAL,
    10: REGAL_HIGH,
    11: REGAL_HIGH,
    12: REGAL,
  },
};

/** Pale ice of a glacier. */
export const colors: EffectColors = [0x35566e, 0x8fb9d0, 0xeef7fa];
