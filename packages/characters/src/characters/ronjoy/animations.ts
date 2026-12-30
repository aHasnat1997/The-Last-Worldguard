import { EFFECT_CUES, type EffectCues } from "../../shared/effects/cues";
import type { Adaptations } from "../../shared/motion/retarget";
import type { SourcePose } from "../../shared/motion/source-clip";
import { SWORD_MOVES } from "../../shared/motion/sword-moves";

/** Rests the blade on the ground. */
const LEAN_ON_BLADE: Partial<SourcePose> = { b1: 72, b2: 26 };

/** What differs from the shared animations, picture by picture. */
export const adaptations: Adaptations = {
  ...SWORD_MOVES,
  defeat: {
    4: { b1: 76, b2: 38 },
    5: { b1: 74, b2: 32 },
    6: LEAN_ON_BLADE,
    7: LEAN_ON_BLADE,
    8: LEAN_ON_BLADE,
    9: LEAN_ON_BLADE,
    10: LEAN_ON_BLADE,
    11: LEAN_ON_BLADE,
  },
};

/** The shared effects, with those of the cut at the hand that holds the blade. */
export const cues: EffectCues = {
  ...EFFECT_CUES,
  attack_combo_02: [{ on: "impact", effect: "punch_burst", at: "frontFist", scale: 1 }],
};
