import { describe, expect, it } from "vitest";

import { shapePoints, type Bend } from "./bends";
import { stepFoot, STRIDE } from "./gaits";
import { createGrid } from "./grid";
import { IDENTITY } from "./matrix";

/**
 * Puts a narrow strip of points through some bends.
 *
 * @param heights - The heights of the points.
 * @param bends - The bends.
 * @returns The points: x, y, x, y, …
 */
function bend(heights: readonly number[], bends: readonly Bend[]): number[] {
  const rest = new Float64Array(heights.flatMap((y) => [-1, y, 1, y]));
  const out = new Float64Array(rest.length);
  shapePoints(rest, { bends, drift: 0, breath: 1 }, IDENTITY, out);
  return [...out];
}

describe("shapePoints", () => {
  it("leaves the part before a joint alone and turns the part after it", () => {
    const elbow = { at: 100, from: 50, to: 150, angle: Math.PI / 2 };
    const points = bend([0, 200], [elbow]);
    expect(points.slice(0, 2)).toEqual([-1, 0]);
    // A point 100 below the joint swings to 100 beside it.
    expect(points[4]).toBeCloseTo(-100);
    expect(points[5]).toBeCloseTo(99);
  });
});

describe("createGrid", () => {
  it("skips empty cells", () => {
    const grid = createGrid({ left: 0, top: 0, width: 100, height: 100 }, 50, (left) => left > 0);
    expect(grid.cells).toEqual([1, 4]);
  });
});

describe("stepFoot", () => {
  it("does not slide while the foot is on the ground", () => {
    const [early, late] = [stepFoot(0.1), stepFoot(0.3)];
    // The body travels exactly as far as the foot moves back.
    expect(early.x - late.x).toBeCloseTo(0.2 * STRIDE);
  });

  it("lands where the next step starts", () => {
    expect(Math.abs(stepFoot(0.999).x - stepFoot(0).x)).toBeLessThan(12);
    expect(stepFoot(0.75).lift).toBeGreaterThan(60);
  });
});
