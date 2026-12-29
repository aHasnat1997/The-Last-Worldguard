import type { HeroId } from "@/types/hero";

import type { Hero } from "../types";

/** Mock data. */
const HEROES: Readonly<Record<HeroId, Hero>> = {
  rudro: {
    id: "rudro",
    tagline: "The forge of Zarok",
    story:
      "Born when Zarok’s core first cooled. His arms are the planet’s own rock, still burning inside.",
    traits: [
      { label: "Power", value: "Fire" },
      { label: "Style", value: "Slow, heavy hits" },
      { label: "Build", value: "Wide and massive" },
      { label: "Wears", value: "Smith’s coat" },
    ],
    palette: ["#160a30", "#5e3c9c", "#c81f3f", "#f2541b", "#ffc21a", "#e9d9c2"],
    details: [
      { caption: "Mask and flame crest", crop: { left: -212, top: -115, width: 523 } },
      { caption: "Lava-rock fists", crop: { left: -59, top: -323, width: 363 } },
    ],
  },
  tushar: {
    id: "tushar",
    tagline: "The silence of Nivara",
    story: "He speaks once a winter. Ice has grown over one arm since the day the rivers stopped.",
    traits: [
      { label: "Power", value: "Ice" },
      { label: "Style", value: "Long reach, control" },
      { label: "Build", value: "Tall and still" },
      { label: "Wears", value: "Storm parka, red scarf" },
    ],
    palette: ["#17123f", "#5b539f", "#bdb5ea", "#4fa3e3", "#9bddf6", "#c81f3f"],
    details: [
      { caption: "Hood and ice beard", crop: { left: -175, top: -97, width: 451 } },
      { caption: "Frozen claw", crop: { left: -150, top: -211, width: 291 } },
    ],
  },
  bijli: {
    id: "bijli",
    tagline: "The spark of Tarshan",
    story:
      "Tarshan has not seen sunlight in years. She is the only light her people have left.",
    traits: [
      { label: "Power", value: "Storm" },
      { label: "Style", value: "Fast, many small hits" },
      { label: "Build", value: "Light and quick" },
      { label: "Wears", value: "Flight jacket" },
    ],
    palette: ["#170e3c", "#4a2a7e", "#3d2bd6", "#e07b32", "#ffd42e", "#ede9fb"],
    details: [
      { caption: "Thundercloud hair", crop: { left: -132, top: -53, width: 363 } },
      { caption: "Coil gauntlet", crop: { left: -184, top: -73, width: 305 } },
    ],
  },
};

/**
 * Loads the page about a hero.
 *
 * @param heroId - The hero to read about.
 * @returns The hero.
 */
export function fetchHero(heroId: HeroId): Promise<Hero> {
  return Promise.resolve(HEROES[heroId]);
}
