import type { CharacterDefinition } from "../../types";
import { FIRE, WEAPON_TRAILS } from "../../shared/effects/cues";
import { createAnimations } from "../../shared/motion/retarget";
import { adaptations, cues } from "./animations";
import figure from "./assets/figure.webp";
import portrait from "./assets/portrait.webp";
import sheet from "./assets/rig.webp";
import { rig } from "./rig";

/** Ronjoy: helmet, cloak and a heavy blade in the leading hand. */
export const ronjoy: CharacterDefinition<"ronjoy"> = {
  id: "ronjoy",
  pictures: { figure, portrait },
  rig: { sheet, spec: rig },
  height: 1303,
  animations: createAnimations(rig, adaptations),
  cues,
  trails: WEAPON_TRAILS,
  colors: FIRE,
};
