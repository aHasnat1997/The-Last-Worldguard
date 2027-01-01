import { describe, expect, it } from "vitest";

import { GATHER_SECONDS, NO_POWER, powerAt } from "./power-up";

const PARTS = Object.keys(NO_POWER) as (keyof typeof NO_POWER)[];

describe("powerAt", () => {
  it("starts in the shadow, standing still", () => {
    expect(powerAt(0)).toEqual({ ...NO_POWER, shade: 1 });
  });

  it("does not jump at the burst", () => {
    const before = powerAt(GATHER_SECONDS - 1e-6);
    const after = powerAt(GATHER_SECONDS);
    for (const part of PARTS) expect(after[part]).toBeCloseTo(before[part], 3);
  });

  it("stretches the body and lights it after the burst", () => {
    const { crouch, light, shade } = powerAt(GATHER_SECONDS + 0.3);
    expect(crouch).toBeLessThan(0);
    expect(light).toBeGreaterThan(0.3);
    expect(shade).toBeLessThan(0.01);
  });

  it("ends as the standing figure", () => {
    for (const part of PARTS) expect(powerAt(5)[part]).toBeCloseTo(0, 2);
  });
});
