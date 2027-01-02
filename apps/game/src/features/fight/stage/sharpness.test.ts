import { describe, expect, it } from "vitest";

import { createSharpness, type Sharpness } from "./sharpness";

/**
 * Plays for some seconds on a pretended device.
 *
 * @param sharpness - What to test.
 * @param getTime - Milliseconds of a picture with so many pixels per point.
 */
function play(sharpness: Sharpness, getTime: (density: number) => number): void {
  for (let picture = 0; picture < 1000; picture += 1) sharpness.watch(getTime(sharpness.get()));
}

describe("createSharpness", () => {
  it("stays sharp on a fast device", () => {
    const sharpness = createSharpness(2);
    play(sharpness, () => 16.7);
    expect(sharpness.get()).toBe(2);
  });

  it("takes fewer pixels until the fight is fluent", () => {
    const sharpness = createSharpness(2);
    play(sharpness, (density) => 4 + density ** 2 * 10);
    expect(sharpness.get()).toBe(1);
  });

  it("notices when only some pictures come a beat too late", () => {
    const sharpness = createSharpness(2);
    for (let picture = 0; picture < 500; picture += 1) {
      const isLate = sharpness.get() > 1.5 && picture % 4 === 0;
      sharpness.watch(isLate ? 33.3 : 16.7);
    }
    expect(sharpness.get()).toBe(1.5);
  });

  it("goes back when fewer pixels do not help", () => {
    const sharpness = createSharpness(2);
    play(sharpness, () => 33.3);
    expect(sharpness.get()).toBe(2);
  });

  it("never draws more pixels than the screen has", () => {
    expect(createSharpness(1).get()).toBe(1);
  });

  it("ignores single hiccups and time in another tab", () => {
    const sharpness = createSharpness(2);
    for (let picture = 0; picture < 500; picture += 1) {
      sharpness.watch(picture % 10 === 0 ? 60 : 16.7);
      sharpness.watch(5000);
    }
    expect(sharpness.get()).toBe(2);
  });
});
