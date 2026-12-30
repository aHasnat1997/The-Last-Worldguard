import {
  CHARACTERS,
  type AnimationName,
  type JointSpec,
  type Pose,
} from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { createPuppet } from "./puppet";
import type { Art, Joint } from "./rig-loader";

/** Feet and blades may touch the ground, with a little room for rounding and drawn edges. */
const TOLERANCE = 6;

/**
 * Stands in for the loaded pictures. Only their sizes matter here.
 *
 * @param spec - A joint of a character.
 * @returns The joint with pictures.
 */
function load({ children, ...joint }: JointSpec): Joint {
  return {
    ...joint,
    children: children.map((child): Art | Joint =>
      "children" in child
        ? load(child)
        : {
            canvas: { width: child.width, height: child.height } as HTMLCanvasElement,
            left: child.left,
            top: child.top,
          },
    ),
  };
}

describe.each(Object.values(CHARACTERS))("$id", ({ rig: { spec }, animations }) => {
  const puppet = createPuppet({ spec, joints: spec.joints.map(load), animations });
  const getTips = (pose: Pose, floor: number) => puppet(pose, floor).tips;

  it.each(Object.keys(animations) as AnimationName[])("keeps the weapon above the ground in %s", (name) => {
    for (const pose of animations[name].frames) {
      const { frontHand } = getTips(pose, spec.ground);
      expect(frontHand.y).toBeLessThanOrEqual(spec.ground + TOLERANCE);
    }
  });

  it.runIf(spec.straightLeg)("floats, and never dips the hem into the ground", () => {
    for (const { frames } of Object.values(animations)) {
      for (const pose of frames) {
        const { frontFoot, backFoot } = getTips(pose, spec.ground);
        // Both ends of the hem are level only when the gown hangs straight.
        const middle = (frontFoot.y + backFoot.y) / 2;
        expect(middle).toBeLessThanOrEqual(spec.ground + TOLERANCE);
      }
    }
  });

  it.skipIf(spec.straightLeg)("keeps both feet on the ground, however tall the hero stands", () => {
    const [ready, tall] = [animations.idle.frames[0], animations.victory.frames.at(-1)];
    if (!ready || !tall) throw new Error("An animation needs pictures.");
    const standing = getTips(ready, spec.ground);
    const winning = getTips(tall, spec.ground);
    for (const foot of ["frontFoot", "backFoot"] as const) {
      expect(Math.abs(winning[foot].y - standing[foot].y)).toBeLessThan(TOLERANCE);
    }
  });

  it("turns the weapon only as far as the ground demands", () => {
    const pose = animations.crouch.frames.at(-1);
    if (!pose) throw new Error("An animation needs pictures.");
    // A blade points down by itself, a staff only when it is turned around.
    const [down] = [0, 180]
      .map((grip) => ({ ...pose, frontArm: { upper: 10, fore: 0 }, grip }))
      .sort((a, b) => getTips(b, spec.ground * 2).frontHand.y - getTips(a, spec.ground * 2).frontHand.y);
    if (!down) throw new Error("There are two ways to hold a weapon.");
    const free = getTips(down, spec.ground * 2);
    // Halfway up the weapon, because short ones would not reach the real ground.
    const floor = (free.frontFist.y + free.frontHand.y) / 2;
    const held = getTips(down, floor);
    const getReach = ({ frontHand, frontFist }: typeof free) =>
      Math.hypot(frontHand.x - frontFist.x, frontHand.y - frontFist.y);
    expect(free.frontHand.y).toBeGreaterThan(floor + TOLERANCE);
    expect(held.frontHand.y).toBeLessThanOrEqual(floor + TOLERANCE);
    expect(held.frontFist).toEqual(free.frontFist);
    expect(getReach(held)).toBeCloseTo(getReach(free));
  });
});
