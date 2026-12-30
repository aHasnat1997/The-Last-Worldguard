import type { CharacterDefinition } from "../../types";
import { POLE_CUES, WEAPON_TRAILS } from "../../shared/effects/cues";
import { createAnimations } from "../../shared/motion/retarget";
import { adaptations, colors } from "./animations";
import figure from "./assets/figure.webp";
import portrait from "./assets/portrait.webp";
import sheet from "./assets/rig.webp";
import { rig } from "./rig";

/** Surjo: bird mask, black feathers and a sun on a long staff. */
export const surjo: CharacterDefinition<"surjo"> = {
  id: "surjo",
  pictures: { figure, portrait },
  rig: { sheet, spec: rig },
  height: 1280,
  animations: createAnimations(rig, adaptations),
  cues: POLE_CUES,
  trails: WEAPON_TRAILS,
  colors,
};
