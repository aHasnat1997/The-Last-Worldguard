import type { Pose } from "@The-Last-Worldguard/characters";

import type { Bend, Shape } from "./bends";
import type { LegName } from "./legs";
import { toRadians, type Matrix } from "./matrix";
import { clamp, mix } from "./numbers";
import type { Art, Joint } from "./rig-loader";

/** Half the length over which a joint bends, in units of the hero. */
const BEND = { elbow: 50, knee: 58, ankle: 26, neck: 38 };
/** The part of the spine that curves when the body leans, measured from the hips. */
const SPINE = { top: -230, bottom: 25 };
/** Skirts follow this share of the swing of the legs, but never further than this angle. */
const SKIRT = { share: 0.5, max: 0.65, bottom: 170 };
/** In the drawings the shoulders already stand at this angle to the picture, in radians. */
const DRAWN_TURN = 0.75;
/** Share of the widening that is shown. */
const MAX_SPREAD = 0.4;
/** How far the middle of a part moves across when the body turns, in units per radian. */
export const DRIFT = { chest: -52, head: -26, hips: -40, back: 34 };
/** The chest gets this much narrower or wider with the shoulders. */
const CHEST_WIDTH = 0.28;
/** Wings rise with a full chest. They turn around this height, by this angle in radians. */
const WING = { above: -2000, root: -260, beat: 0.05 };
/** Each breath makes the chest this much wider and lifts the shoulders. */
export const BREATH = { width: 0.022, lift: 6 };

/** A joint in its place, with everything its pictures need to bend. */
export interface PlacedJoint {
  /** The joint. */
  joint: Joint;
  /** Its place. */
  matrix: Matrix;
  /** The turn from its parent, in radians. */
  turned: number;
  /** Pictures and joints, from back to front. */
  children: (Art | PlacedJoint)[];
}

/** What the pictures of one pose have in common. */
export interface Bearing {
  /** The pose. */
  pose: Pose;
  /** The turn of each thigh, which skirts follow. */
  thighs: Record<LegName, number>;
}

/**
 * Finds how wide a pair of shoulders or hips looks after a turn.
 *
 * @param turn - The turn in radians.
 * @returns The share of the drawn width.
 */
export function getWidth(turn: number): number {
  const width = Math.cos(DRAWN_TURN - turn) / Math.cos(DRAWN_TURN);
  // Arms that move too far out would show where they were cut off.
  return width > 1 ? 1 + (width - 1) * MAX_SPREAD : width;
}

/**
 * Finds how the pictures of a joint bend. A limb bends into its neighbors on
 * both ends, so knees and elbows look like skin instead of hinges.
 *
 * @param placed - The joint.
 * @param art - The picture.
 * @param bearing - The pose.
 * @returns The bends.
 */
export function getShape(placed: PlacedJoint, art: Art, { pose, thighs }: Bearing): Shape {
  const { joint, turned, children } = placed;
  const { role } = joint;
  const bends: Bend[] = [];
  const bendTop = (reach: number) =>
    bends.push({ at: 0, from: reach, to: -reach, angle: -turned });
  const bendBottom = (reach: number) => {
    const next = children.find((child): child is PlacedJoint => "matrix" in child);
    if (!next) return;
    const { y } = next.joint;
    bends.push({ at: y, from: y - reach, to: y + reach, angle: next.turned });
  };
  let drift = 0;
  let breath = 1;
  switch (role) {
    case "frontArm":
    case "backArm":
      // A wide sleeve hangs from the upper arm instead of following the hand.
      if (!art.soft) bendBottom(BEND.elbow);
      break;
    case "frontHand":
    case "backHand":
      if (!art.isRigid) bendTop(BEND.elbow);
      break;
    case "frontThigh":
    case "backThigh":
      bendBottom(BEND.knee);
      break;
    case "frontShin":
    case "backShin":
      bendTop(BEND.knee);
      bendBottom(BEND.ankle);
      break;
    case "frontFoot":
    case "backFoot":
      bendTop(BEND.ankle);
      break;
    case "head":
      bendTop(BEND.neck);
      drift = DRIFT.head * pose.turn.chest;
      break;
    case "trunk":
      bends.push({ at: 0, from: SPINE.top, to: SPINE.bottom, angle: -toRadians(pose.lean) });
      drift = DRIFT.chest * pose.turn.chest;
      breath =
        (1 + clamp(pose.breath, -1, 1) * BREATH.width) * mix(1, getWidth(pose.turn.chest), CHEST_WIDTH);
      break;
    case "cloth":
      if (art.soft?.kind === "wing") {
        const beat = pose.breath * WING.beat;
        bends.push({ at: WING.root, from: WING.above, to: WING.above + 1, angle: beat, right: -beat });
      }
      break;
    case "hips":
    case "frontChain":
    case "backChain":
    case null:
      break;
  }
  if (role === "cloth" && placed.matrix.b === 0) {
    const follow = (turn: number) => clamp(turn * SKIRT.share, -SKIRT.max, SKIRT.max);
    drift = DRIFT.hips * pose.turn.hips;
    bends.push({
      at: 0,
      from: 0,
      to: SKIRT.bottom,
      angle: follow(thighs.back),
      right: follow(thighs.front),
    });
  }
  return { bends, drift, breath };
}
