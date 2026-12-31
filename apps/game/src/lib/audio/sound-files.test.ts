import { describe, expect, it } from "vitest";

import { getGroundMusic, GROUND_NAMES } from "@/lib/data/grounds";

import { EFFECT_NAMES, getEffectFiles, getLoop, getMusicFile } from "./sound-files";

describe("sound files", () => {
  it("has a recording for every sound", () => {
    for (const name of EFFECT_NAMES) expect(getEffectFiles(name), name).not.toHaveLength(0);
    // Heard all the time, so one recording would get tiring.
    expect(getEffectFiles("hit-light").length).toBeGreaterThan(3);
  });

  it("has a different song for every planet", () => {
    const songs = GROUND_NAMES.map((planet) => getMusicFile(getGroundMusic(planet)));
    expect(new Set(songs).size).toBe(GROUND_NAMES.length);
  });

  it("repeats songs but not the music after a fight", () => {
    const loop = getLoop("theme");
    expect(loop?.end).toBeGreaterThan((loop?.start ?? 0) + 30);
    expect(getLoop("won")).toBeNull();
  });
});
