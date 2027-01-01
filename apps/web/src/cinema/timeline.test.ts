import { describe, expect, it } from "vitest";

import { clamp01, follow, mix, rise, swell, track } from "./timeline";

describe("timeline", () => {
  it("keeps shares between 0 and 1", () => {
    expect([clamp01(-2), clamp01(0.4), clamp01(7)]).toEqual([0, 0.4, 1]);
  });

  it("rises softly between two moments", () => {
    expect(rise(0.2, 0.6, 0.1)).toBe(0);
    expect(rise(0.2, 0.6, 0.4)).toBeCloseTo(0.5);
    expect(rise(0.2, 0.6, 0.9)).toBe(1);
  });

  it("comes and goes again", () => {
    expect(swell(0.2, 0.8, 0.1, 0.1)).toBe(0);
    expect(swell(0.2, 0.8, 0.1, 0.5)).toBe(1);
    expect(swell(0.2, 0.8, 0.1, 0.9)).toBe(0);
  });

  it("stays at the first and the last stop", () => {
    const stops = [[0.2, 5], [0.5, 9], [0.8, 1]] as const;
    expect(track(stops, 0)).toBe(5);
    expect(track(stops, 0.5)).toBe(9);
    expect(track(stops, 0.65)).toBeCloseTo(5);
    expect(track(stops, 3)).toBe(1);
  });

  it("follows a goal equally fast in small and big steps", () => {
    const once = follow(0, 10, 7, 0.1);
    const twice = follow(follow(0, 10, 7, 0.05), 10, 7, 0.05);
    expect(twice).toBeCloseTo(once);
    expect(mix(0, 10, 0.5)).toBeCloseTo(follow(0, 10, Math.LN2, 1));
  });
});
