/**
 * Every character: pictures, joints, movements, and the effects of their hits.
 * It has only data, so the game decides how to draw it.
 *
 * @module characters
 */
export { CHARACTERS, findCharacter, type CharacterId } from "./registry";
export { EFFECT_HEIGHT, EFFECTS, type EffectId } from "./shared/effects";
export {
  PROJECTILE,
  FIRE,
  type Anchor,
  type EffectCue,
  type EffectColors,
  type EffectCues,
} from "./shared/effects/cues";
export { GUARD_PLACE, IMPACT_HEIGHT, IMPACTS, type ImpactKind } from "./shared/impact";
export { GOWN_TUCK } from "./shared/motion/hover";
export { TEXTURE_SCALE } from "./shared/motion/legs";
export type { Arm, Foot, Pose } from "./pose";
export type { ArtSpec, JointSpec, Point, RigSpec, Role, SoftKind, SoftSpec } from "./rig-spec";
export type {
  AnimationDefinition,
  AnimationEvent,
  AnimationEventType,
  AnimationName,
  CharacterDefinition,
  EffectDefinition,
} from "./types";
