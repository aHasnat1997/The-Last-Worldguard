import { DRAWN_HEROES, FIRE } from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { repaint } from "./recolor";

const { colors } = DRAWN_HEROES.orun;
const toPixel = (color: number, opacity = 255) =>
  new Uint8ClampedArray([color >> 16, (color >> 8) & 0xff, color & 0xff, opacity]);

describe("repaint", () => {
  it.each([0, 1, 2] as const)("turns color %i of fire into the one of the hero", (index) => {
    const pixel = toPixel(FIRE[index]);
    repaint(pixel, colors);
    for (const [channel, value] of toPixel(colors[index]).entries()) {
      expect(Math.abs((pixel[channel] ?? 0) - value)).toBeLessThanOrEqual(3);
    }
  });

  it("keeps smoke, stones and empty places", () => {
    for (const pixel of [toPixel(0x8c8a88), toPixel(0x2a2830), toPixel(FIRE[1], 0)]) {
      const before = [...pixel];
      repaint(pixel, colors);
      expect([...pixel]).toEqual(before);
    }
  });
});
