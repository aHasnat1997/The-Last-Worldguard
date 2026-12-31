import { describe, expect, it } from "vitest";

import { AIRS, createMotes, getLightning, MOST_MOTES, placeMote } from "./air";
import { WORLD } from "./camera";

/**
 * Counts up through shares from 0 to 1 that look random but never change.
 *
 * @returns Gives the next share.
 */
function createDice(): () => number {
  let turn = 0;
  return () => (turn += 0.618034) % 1;
}

const MOTES = createMotes(createDice());
const HOUR = 60 * 60 * 60;

describe("placeMote", () => {
  it.each(Object.entries(AIRS))("keeps %s near the world, however long a fight lasts", (_, air) => {
    expect(air.count).toBeLessThanOrEqual(MOST_MOTES);
    for (const mote of MOTES) {
      for (const clock of [0, 1, 777, HOUR]) {
        const { x, y, alpha, size } = placeMote(air, mote, clock);
        expect(Math.abs(x - WORLD.width / 2)).toBeLessThanOrEqual(WORLD.width / 2 + 80);
        expect(Math.abs(y - WORLD.height / 2)).toBeLessThanOrEqual(WORLD.height / 2 + 80);
        expect(alpha).toBeGreaterThanOrEqual(0);
        expect(alpha).toBeLessThanOrEqual(1);
        expect(size).toBeGreaterThan(0);
      }
    }
  });

  it("lets embers rise and snow fall", () => {
    const mote = { x: 0.5, y: 0.5, nearness: 1, phase: 0, hue: 0, isFront: false };
    const getFall = (name: "embers" | "snow") =>
      placeMote(AIRS[name], mote, 120).y - placeMote(AIRS[name], mote, 0).y;
    expect(getFall("embers")).toBeLessThan(0);
    expect(getFall("snow")).toBeGreaterThan(0);
  });

  it("keeps things in front of the fighters faint", () => {
    const [mote] = MOTES;
    if (!mote) throw new Error("There are no motes.");
    const [back, front] = [false, true].map((isFront) => placeMote(AIRS.snow, { ...mote, isFront }, 0));
    expect(front?.alpha).toBeLessThan(back?.alpha ?? 0);
  });
});

describe("getLightning", () => {
  it("is weak, and dark most of the time", () => {
    const lights = Array.from({ length: 1040 }, (_, clock) => getLightning(clock));
    expect(Math.max(...lights)).toBeLessThan(0.15);
    expect(lights.filter((light) => light === 0).length).toBeGreaterThan(800);
  });
});
