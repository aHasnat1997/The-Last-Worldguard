import type { Pose } from "../../pose";
import type { JointSpec, RigSpec } from "../../rig-spec";
import type { AnimationDefinition, AnimationName } from "../../types";
import { findJoint, type Footing } from "./body";
import clips from "./clips.json";
import { GLIDE_CLIPS } from "./glide-clips";
import { createHover } from "./hover";
import { createLegs } from "./legs";
import { OWN_CLIPS } from "./own-clips";
import type { SourceClip, SourcePose } from "./source-clip";

/** The movements of characters with legs. */
const CLIPS: Readonly<Record<AnimationName, SourceClip>> = {
  ...(clips as Readonly<Record<Exclude<AnimationName, keyof typeof OWN_CLIPS>, SourceClip>>),
  ...OWN_CLIPS,
};
/** The turn at which the reference fighter stands ready. Characters are drawn that way. */
const READY_YAW = 0.45;
/** Hips turn half as far as shoulders. */
const HIP_SHARE = 0.5;
/** The spine takes this share of the bend of the chest. The head takes the rest. */
const CHEST_SHARE = 0.6;
/** Shoulders sink this far when the chest is empty. */
const EMPTY_CHEST = 2.6;

/**
 * Creates the function that fits poses to one character. Angles stay as they
 * are, and the footing takes care of lengths.
 *
 * @param spec - The character.
 * @param footing - What carries the character.
 * @returns A function from reference poses to the character's poses.
 */
function createFitter(spec: RigSpec, { place }: Footing): (source: SourcePose) => Pose {
  const held = findJoint(spec.joints, "frontHand")?.children.find(
    (child): child is JointSpec => "children" in child,
  );
  return (source) => {
    const lean = source.lean + source.cu * CHEST_SHARE;
    const chest = READY_YAW - source.yaw;
    const stance = place(source, lean);
    const { spin } = stance;
    return {
      ...stance,
      lean: lean - spin,
      head: source.lean + source.cu + source.head - lean,
      frontArm: { upper: 90 - source.b1 + spin, fore: 90 - source.b2 + spin },
      backArm: { upper: 90 - source.a1 + spin, fore: 90 - source.a2 + spin },
      turn: { chest, hips: chest * HIP_SHARE },
      stretch: { frontArm: source.bs, backArm: source.as, body: source.st },
      breath: -source.shr / EMPTY_CHEST,
      grip: source.weapon === undefined ? 0 : source.weapon - source.b2 - (held?.angle ?? 0),
      gather: 0,
    };
  };
}

/** What one character does differently, picture by picture. */
export type Adaptations = Partial<
  Readonly<Record<AnimationName, Readonly<Record<number, Partial<SourcePose>>>>>
>;

/**
 * How a character carries themselves in every animation.
 *
 * @param pose - A pose with the character's changes.
 * @param name - The animation it belongs to.
 * @returns The pose as this character would take it.
 */
export type Posture = (pose: SourcePose, name: AnimationName) => SourcePose;

/**
 * Fits the shared animations to a character.
 *
 * @param spec - The character taken apart.
 * @param adaptations - What the character does differently, for example with a weapon.
 * @param posture - What the character does differently all the time.
 * @returns Every animation.
 */
export function createAnimations(
  spec: RigSpec,
  adaptations: Adaptations = {},
  posture: Posture = (pose) => pose,
): Readonly<Record<AnimationName, AnimationDefinition>> {
  const footing = spec.straightLeg ? createHover(spec, spec.straightLeg) : createLegs(spec);
  const fit = createFitter(spec, footing);
  const sources = spec.straightLeg ? { ...CLIPS, ...GLIDE_CLIPS } : CLIPS;
  const names = Object.keys(sources) as AnimationName[];
  const animations = names.map((name): [AnimationName, AnimationDefinition] => {
    const { frames, stride, ...rest } = sources[name];
    const changes = adaptations[name];
    return [
      name,
      {
        ...rest,
        ...(stride !== undefined && { stride: stride * footing.scale }),
        frames: frames.map((frame, index) => fit(posture({ ...frame, ...changes?.[index] }, name))),
      },
    ];
  });
  return Object.fromEntries(animations) as Record<AnimationName, AnimationDefinition>;
}
