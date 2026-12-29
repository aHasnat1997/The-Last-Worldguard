import { describe, expect, it } from "vitest";

import { POSES, READY } from "./poses";
import { createSprings, toChannels, toPose } from "./springs";

const SNAP = { speed: 1.1, firmness: 0.6 };

describe("createSprings", () => {
  it("keeps every number of a pose", () => {
    expect(toPose(toChannels(POSES.dash))).toEqual(POSES.dash);
  });

  it("swings past the pose and then settles in it", () => {
    const body = createSprings(READY);
    const target = { ...toChannels(READY), frontUpper: 90 };
    let highest = 0;
    for (let step = 0; step < 60; step += 1) {
      body.update(target, SNAP, 1);
      highest = Math.max(highest, body.values.frontUpper);
    }
    expect(highest).toBeGreaterThan(92);
    expect(body.values.frontUpper).toBeCloseTo(90, 1);
  });

  it("moves the hips before the hands", () => {
    const body = createSprings(READY);
    const start = toChannels(READY);
    body.update({ ...start, hipX: start.hipX + 1, frontFore: start.frontFore + 1 }, SNAP, 1);
    expect(body.values.hipX - start.hipX).toBeGreaterThan(body.values.frontFore - start.frontFore);
  });

  it("stands still when no time passes", () => {
    const body = createSprings(READY);
    body.update(toChannels(POSES.dash), SNAP, 0);
    expect(toPose(body.values)).toEqual(READY);
  });

  it("looks the same at 60 and 144 pictures a second", () => {
    const slow = createSprings(READY);
    const fast = createSprings(READY);
    const target = toChannels(POSES.dash);
    for (let step = 0; step < 5; step += 1) slow.update(target, SNAP, 1);
    for (let step = 0; step < 12; step += 1) fast.update(target, SNAP, 5 / 12);
    expect(Math.abs(slow.values.lean - fast.values.lean)).toBeLessThan(1.5);
  });
});
