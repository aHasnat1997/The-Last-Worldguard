import type { EffectColors } from "../../shared/effects/cues";
import type { Adaptations } from "../../shared/motion/retarget";
import type { SourcePose } from "../../shared/motion/source-clip";
import { LOW_SWORD_MOVES, lowerHand } from "../../shared/motion/sword-moves";

/** Holds the sword in front of the chest instead of the face. */
export const posture = lowerHand(-8);

/** Sinks down on the sword, whose point rests on the ground, with a hand on the gown. */
const LEAN_ON_BLADE: Partial<SourcePose> = { ph: 92, lean: 22, cu: 12, b1: 58, b2: 34, a1: 104, a2: 24 };
/** Rises above the ground with spread wings and holds the sword upright. */
const ASCENSION: Partial<SourcePose> = {
  px: 0, ph: 182, lean: 6, cu: 0, head: 2, yaw: 0.45, shr: -9,
  a1: 122, a2: 66, b1: 34, b2: -46, weapon: -92,
};
/** The same, while the wings beat down. */
const ASCENSION_HIGH: Partial<SourcePose> = { ...ASCENSION, ph: 188, lean: 4, shr: 3, a1: 128, b1: 30 };

/** What differs from the shared animations, picture by picture. */
export const adaptations: Adaptations = {
  ...LOW_SWORD_MOVES,
  defeat: {
    3: { ph: 136, b1: 74, b2: 30, a1: 104, a2: 50 },
    4: { ph: 118, b1: 70, b2: 38, a1: 104, a2: 40 },
    5: { ph: 104, b1: 64, b2: 36, a1: 104, a2: 32 },
    6: LEAN_ON_BLADE,
    7: LEAN_ON_BLADE,
    8: LEAN_ON_BLADE,
    9: { ...LEAN_ON_BLADE, ph: 93.5, lean: 21 },
    10: { ...LEAN_ON_BLADE, ph: 94, lean: 20.5 },
    11: { ...LEAN_ON_BLADE, ph: 93, lean: 21 },
  },
  victory: {
    5: { ...ASCENSION, ph: 168, b1: 50, b2: -60 },
    6: ASCENSION,
    7: ASCENSION,
    8: ASCENSION,
    9: ASCENSION_HIGH,
    10: ASCENSION_HIGH,
    11: ASCENSION,
    12: ASCENSION,
  },
};

/** Pale light of the sky. */
export const colors: EffectColors = [0x3f6f92, 0xa9d8f0, 0xffffff];
