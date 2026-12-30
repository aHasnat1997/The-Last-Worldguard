import type { Pose } from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { IDENTITY } from "./matrix";
import type { Art } from "./rig-loader";
import { getShape, type PlacedJoint } from "./shapes";

const TURNED = Math.PI / 2;

describe("getShape", () => {
  const hand: PlacedJoint = {
    joint: { role: "frontHand", x: 0, y: 0, children: [] },
    matrix: IDENTITY,
    turned: TURNED,
    children: [],
  };
  // A forearm asks for neither the pose nor the thighs.
  const bearing = { pose: {} as Pose, thighs: { front: 0, back: 0 } };
  const art = { left: 0, top: 0 } as Art;

  it("bends skin at the elbow", () => {
    expect(getShape(hand, art, bearing).bends.map(({ angle }) => angle)).toEqual([-TURNED]);
  });

  it("keeps the shape of armor", () => {
    expect(getShape(hand, { ...art, isRigid: true }, bearing).bends).toEqual([]);
  });
});
