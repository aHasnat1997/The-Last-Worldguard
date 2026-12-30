import type { CharacterDefinition } from "../../types";
import { GLIDE_CUES, GLIDE_TRAILS } from "../../shared/effects/cues";
import { createAnimations } from "../../shared/motion/retarget";
import { adaptations, colors, posture } from "./animations";
import figure from "./assets/figure.webp";
import portrait from "./assets/portrait.webp";
import sheet from "./assets/rig.webp";
import { rig } from "./rig";

/** Himani: a plate gown with red crosses, one huge shoulder plate and a broad sword in the leading hand. She glides over the ground. */
export const himani: CharacterDefinition<"himani"> = {
  id: "himani",
  pictures: { figure, portrait },
  rig: { sheet, spec: rig },
  height: 1300,
  animations: createAnimations(rig, adaptations, posture),
  cues: GLIDE_CUES,
  trails: GLIDE_TRAILS,
  colors,
};
