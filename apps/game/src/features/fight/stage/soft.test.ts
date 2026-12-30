import { describe, expect, it } from "vitest";

import { createGrid } from "./grid";
import { createSoft, getLooseness, type Air } from "./soft";
import type { SoftSpec } from "@The-Last-Worldguard/characters";

const CAPE: SoftSpec = { kind: "cloth", pulls: [[0, 0, 0, 400]] };
const GRID = createGrid({ left: -100, top: 0, width: 200, height: 400 }, 50, () => true);
const STILL: Air = { steps: 1, moved: { x: 0, y: 0 }, clock: 0, floor: 2000 };
/** The points of the hem follow those of the rest of the cape. */
const HEM = GRID.rest.length - 2;

/**
 * Lets a cape move for a while.
 *
 * @param steps - How long.
 * @param air - What moves it.
 * @param spec - What it is made of.
 * @returns Where its points are.
 */
function run(steps: number, air: Partial<Air>, spec = CAPE): Float64Array {
  const soft = createSoft(GRID, spec);
  let points = GRID.rest.slice();
  for (let step = 0; step <= steps; step += 1) {
    points = GRID.rest.slice();
    soft.update(points, 0, { ...STILL, ...air });
  }
  return points;
}

describe("createSoft", () => {
  it("is sewn on at the start of a pull and loose at its end", () => {
    expect(getLooseness(CAPE, 30, -50)).toBe(0);
    expect(getLooseness(CAPE, 30, 200)).toBeCloseTo(0.5);
    expect(getLooseness(CAPE, 30, 500)).toBe(1);
  });

  it("trails behind a moving hero but stays sewn on", () => {
    const points = run(40, { moved: { x: 18, y: 0 } });
    expect((points[HEM] ?? 0) - (GRID.rest[HEM] ?? 0)).toBeLessThan(-20);
    expect(points[0]).toBe(GRID.rest[0]);
  });

  it("does not stretch when it is pulled away quickly", () => {
    const points = run(6, { moved: { x: 120, y: 0 } });
    const last = GRID.columns * 2;
    const length = Math.hypot(
      (points[HEM] ?? 0) - (points[HEM - last] ?? 0),
      (points[HEM + 1] ?? 0) - (points[HEM + 1 - last] ?? 0),
    );
    expect(length).toBeLessThan(65);
  });

  it("never falls through the ground", () => {
    const points = run(30, { moved: { x: 0, y: -40 }, floor: 420 });
    for (let index = 1; index < points.length; index += 2) {
      expect(points[index]).toBeLessThanOrEqual(420);
    }
  });

  it("spreads a cape on the ground, but leaves a hem where it was drawn", () => {
    const cape: SoftSpec = { ...CAPE, kind: "cape" };
    expect(run(5, { floor: 300 }, cape)[HEM + 1]).toBeLessThanOrEqual(300);
    expect(run(5, { floor: 300 })[HEM + 1]).toBeGreaterThan(300);
  });
});
