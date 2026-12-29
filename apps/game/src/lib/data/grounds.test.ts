import { describe, expect, it } from "vitest";

import { getGround } from "./grounds";
import { HERO_IDS, HERO_SUMMARIES } from "./heroes";

describe("getGround", () => {
  it("gives every hero's planet a battleground of its own", () => {
    const skies = HERO_IDS.map((id) => getGround(HERO_SUMMARIES[id].planet).layers[0]?.source);
    skies.push(getGround().layers[0]?.source);
    expect(new Set(skies).size).toBe(HERO_IDS.length + 1);
  });

  it("goes from the farthest picture to the nearest", () => {
    const names = getGround("Nox").layers.map(({ name }) => name);
    expect(names).toEqual(["sky", "far", "near", "front"]);
  });

  it("falls back to the broken moon", () => {
    expect(getGround("Nowhere")).toEqual(getGround());
  });
});
