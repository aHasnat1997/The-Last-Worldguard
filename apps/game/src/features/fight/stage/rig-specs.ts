import bijli from "@/assets/heroes/bijli.svg";
import rudro from "@/assets/heroes/rudro.svg";
import tushar from "@/assets/heroes/tushar.svg";
import type { HeroId } from "@/types/hero";

import type { Point } from "./matrix";

/** The parts of a drawing that move. "Front" is the side nearer the opponent. */
export type Role =
  | "trunk"
  | "hips"
  | "head"
  | "frontArm"
  | "frontHand"
  | "backArm"
  | "backHand"
  | "frontThigh"
  | "frontShin"
  | "frontFoot"
  | "backThigh"
  | "backShin"
  | "backFoot";

/** Tells which groups of a hero's drawing are which body parts. */
export interface RigSpec {
  /** The drawing. */
  source: string;
  /** Each moving group, by its position: "2.0.24" is child 24 of child 0 of child 2. */
  roles: Readonly<Record<string, Role>>;
  /** Shapes left out because they would float in the air once the hero moves. */
  hidden: readonly string[];
  /** Height of the ground in the drawing. */
  ground: number;
  /** The middle of the hips in the drawing. */
  pelvis: Point;
  /** The tip of each hand, measured from its elbow. */
  hands: Readonly<Record<"front" | "back", Point>>;
  /** Length of a leg without a knee, for heroes whose coat hides it. */
  straightLeg?: number;
}

/**
 * The hero drawings are made of nested groups that turn around joints, like
 * paper puppets. These tables name the joints.
 */
export const RIG_SPECS: Readonly<Record<HeroId, RigSpec>> = {
  rudro: {
    source: rudro,
    roles: {
      "0": "hips",
      "0.0": "backThigh",
      "0.0.0": "backShin",
      "0.0.0.0": "backFoot",
      "1": "hips",
      "1.0": "frontThigh",
      "1.0.0": "frontShin",
      "1.0.0.0": "frontFoot",
      "2": "trunk",
      "2.0.0.0": "backArm",
      "2.0.0.0.0": "backHand",
      "2.0.24": "head",
      "2.0.26.0": "frontArm",
      "2.0.26.0.0": "frontHand",
    },
    hidden: [],
    ground: 1468,
    pelvis: { x: 500, y: 790 },
    hands: { front: { x: 0, y: 390 }, back: { x: 0, y: 390 } },
  },
  tushar: {
    source: tushar,
    roles: {
      "0": "trunk",
      "0.0.26.0": "backArm",
      "0.0.26.0.1": "backHand",
      "1": "hips",
      "1.0": "backThigh",
      "1.1": "frontThigh",
      "2": "trunk",
      "2.0.32": "head",
      "2.0.35": "frontArm",
      "2.0.35.1": "frontHand",
    },
    hidden: [],
    ground: 1403,
    pelvis: { x: 500, y: 790 },
    hands: { front: { x: 0, y: 370 }, back: { x: 0, y: 290 } },
    straightLeg: 520,
  },
  bijli: {
    source: bijli,
    roles: {
      "0": "hips",
      "0.0": "backThigh",
      "0.0.0": "backShin",
      "0.0.0.0": "backFoot",
      "1": "hips",
      "1.0": "frontThigh",
      "1.0.0": "frontShin",
      "1.0.0.0": "frontFoot",
      "2": "trunk",
      "2.0.0": "head",
      "2.0.1.0": "backArm",
      "2.0.1.0.2": "backHand",
      "2.0.20": "head",
      "2.0.21": "frontArm",
      "2.0.21.2": "frontHand",
    },
    hidden: ["22", "23", "24", "25", "26", "27", "28", "29", "30"].map((part) => `2.0.${part}`),
    ground: 1429,
    pelvis: { x: 500, y: 760 },
    hands: { front: { x: 0, y: 300 }, back: { x: 0, y: 300 } },
  },
};
