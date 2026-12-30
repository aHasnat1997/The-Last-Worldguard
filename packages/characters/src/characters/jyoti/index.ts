import type { CharacterDefinition } from "../../types";
import { GLIDE_CUES, GLIDE_TRAILS } from "../../shared/effects/cues";
import { createAnimations } from "../../shared/motion/retarget";
import { adaptations, colors, posture } from "./animations";
import figure from "./assets/figure.webp";
import portrait from "./assets/portrait.webp";
import sheet from "./assets/rig.webp";
import { rig } from "./rig";

/** Jyoti: hood, halo, two wings and a long sword in the leading hand. She floats instead of walking. */
export const jyoti: CharacterDefinition<"jyoti"> = {
  id: "jyoti",
  pictures: { figure, portrait },
  rig: { sheet, spec: rig },
  height: 1290,
  animations: createAnimations(rig, adaptations, posture),
  cues: GLIDE_CUES,
  trails: GLIDE_TRAILS,
  colors,
};
