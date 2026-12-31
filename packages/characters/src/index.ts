/**
 * Every hero: pictures, drawings of their movements, and their effects.
 * It has only data, so the game decides how to draw it.
 *
 * @module characters
 */
export { DRAWN_HEROES, SHARED_EFFECTS } from "./heroes";
export { FIRE, type EffectColors } from "./heroes/colors";
export {
  SMALL_SHEET,
  type Atlas,
  type DrawnHero,
  type Frame,
  type OwnEffectName,
  type PoseName,
  type SharedEffectName,
  type Spot,
} from "./heroes/types";
