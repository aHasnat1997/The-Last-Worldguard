import { HERO_IDS } from "@The-Last-Worldguard/characters/lore";
import { describe, expect, it } from "vitest";

import { HERO_LAYOUTS } from "./hero-layouts";

describe("HERO_LAYOUTS", () => {
  it.each(HERO_IDS)("tells everything about %s", (id) => {
    const pieces = HERO_LAYOUTS[id].texts.flatMap(({ columns }) => columns.flat());
    expect(pieces).toEqual(expect.arrayContaining(["name", "story", "planet", "link"]));
    expect(pieces.filter((piece) => piece === "motto" || piece === "quote")).toHaveLength(1);
    expect(new Set(pieces).size).toBe(pieces.length);
  });

  it.each(HERO_IDS)("never shows two texts of %s at once", (id) => {
    const { texts } = HERO_LAYOUTS[id];
    for (const [index, text] of texts.entries()) expect(text.from).toBeGreaterThan(texts[index - 1]?.to ?? 0);
  });

  it.each(HERO_IDS)("finishes the winning action of %s before the chapter ends", (id) => {
    const { from, to } = HERO_LAYOUTS[id].staging.acting;
    expect(from).toBeGreaterThan(0);
    expect(to).toBeGreaterThan(from);
    expect(to).toBeLessThan(1);
  });

  it("is another one for each hero", () => {
    const shapes = HERO_IDS.map((id) => JSON.stringify(HERO_LAYOUTS[id].texts.map(({ at, indent, columns }) => [at, indent, columns])));
    expect(new Set(shapes).size).toBe(HERO_IDS.length);
  });
});
