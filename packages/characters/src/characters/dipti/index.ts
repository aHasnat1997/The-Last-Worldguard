import type { CharacterDefinition } from "../../types";
import { POLE_CUES, WEAPON_TRAILS } from "../../shared/effects/cues";
import { createAnimations } from "../../shared/motion/retarget";
import { adaptations, colors, posture } from "./animations";
import figure from "./assets/figure.webp";
import portrait from "./assets/portrait.webp";
import sheet from "./assets/rig.webp";
import { rig } from "./rig";

/** Dipti: hood, long cape and a cross of light above the leading hand. */
export const dipti: CharacterDefinition<"dipti"> = {
  id: "dipti",
  pictures: { figure, portrait },
  rig: { sheet, spec: rig },
  height: 1278,
  animations: createAnimations(rig, adaptations, posture),
  cues: POLE_CUES,
  trails: WEAPON_TRAILS,
  colors,
};
