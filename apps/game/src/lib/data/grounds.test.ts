import { describe, expect, it } from "vitest";

import { getGround, getGroundPreview, getGroundTitle, GROUND_NAMES, LAST_GROUND } from "./grounds";
import { HERO_IDS, HERO_SUMMARIES } from "./heroes";

describe("getGround", () => {
  it("gives every hero's planet a battleground and a title of its own", () => {
    const planets = HERO_IDS.map((id) => HERO_SUMMARIES[id].planet);
    expect(new Set(planets)).toEqual(new Set(GROUND_NAMES));
    for (const find of [(planet: string) => getGround(planet).source, getGroundPreview, getGroundTitle]) {
      expect(new Set(planets.map(find)).size).toBe(HERO_IDS.length);
    }
  });

  it("falls back to the place where a tie is decided", () => {
    expect(getGround("Nowhere")).toEqual(getGround(LAST_GROUND));
    // A name that every object has must not count as a planet.
    expect(getGround("toString")).toEqual(getGround(LAST_GROUND));
  });
});
