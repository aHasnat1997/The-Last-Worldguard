import type { CharacterDefinition } from "../../types";
import { POLE_CUES, WEAPON_TRAILS } from "../../shared/effects/cues";
import { createAnimations } from "../../shared/motion/retarget";
import { adaptations, colors, posture } from "./animations";
import figure from "./assets/figure.webp";
import portrait from "./assets/portrait.webp";
import sheet from "./assets/rig.webp";
import { rig } from "./rig";

/** Bijoya: crested helmet, round shield and a long spear. */
export const bijoya: CharacterDefinition<"bijoya"> = {
  id: "bijoya",
  pictures: { figure, portrait },
  rig: { sheet, spec: rig },
  height: 1360,
  animations: createAnimations(rig, adaptations, posture),
  cues: POLE_CUES,
  trails: WEAPON_TRAILS,
  colors,
};
