import type { HeroId } from "@/types/hero";

import type { Hero } from "../types";

/** Mock data. */
const HEROES: Readonly<Record<HeroId, Hero>> = {
  ronjoy: {
    id: "ronjoy",
    artist: "Ev Ganin",
    tagline: "The last wall of Zarok",
    story:
      "He held the gate of Zarok alone for nine nights. The fire he lit to see by has never gone out.",
    traits: [
      { label: "Power", value: "Fire" },
      { label: "Style", value: "Steady, heavy swings" },
      { label: "Build", value: "Broad and planted" },
      { label: "Wears", value: "Bronze helm, torn cloak" },
    ],
    palette: ["#16110f", "#3b3a35", "#8c6a45", "#8e1f24", "#d9561f", "#f0a93c"],
    details: [
      { caption: "Crested helm", crop: { left: -86, top: -7, width: 308 } },
      { caption: "Glaive of the gate", crop: { left: -155, top: -271, width: 280 } },
    ],
  },
  himani: {
    id: "himani",
    artist: "Ev Ganin",
    tagline: "The silence of Nivara",
    story:
      "She walked into the glacier as a queen and came out as its voice. Snow falls where she looks.",
    traits: [
      { label: "Power", value: "Ice" },
      { label: "Style", value: "Long reach, control" },
      { label: "Build", value: "Tall and gliding" },
      { label: "Wears", value: "Plate gown, red crosses" },
    ],
    palette: ["#101216", "#4b5058", "#a9b2b8", "#e8f3f7", "#b41f28", "#a9ccdb"],
    details: [
      { caption: "Ears that hear snow", crop: { left: -165, top: -22, width: 370 } },
      { caption: "Shield of the old order", crop: { left: -110, top: -69, width: 343 } },
    ],
  },
  bijoya: {
    id: "bijoya",
    artist: "Ev Ganin",
    tagline: "The spear of Tarshan",
    story:
      "Tarshan has not seen sunlight in years. She throws the lightning back at the sky until it opens.",
    traits: [
      { label: "Power", value: "Storm" },
      { label: "Style", value: "Fast, many small hits" },
      { label: "Build", value: "Light and quick" },
      { label: "Wears", value: "War helm, round shield" },
    ],
    palette: ["#1c1a18", "#4a4640", "#a9835a", "#7c2528", "#6d6aa6", "#e2bb52"],
    details: [
      { caption: "Red war crest", crop: { left: -70, top: -6, width: 265 } },
      { caption: "Shield of the plains", crop: { left: -18, top: -148, width: 265 } },
    ],
  },
  kankal: {
    id: "kankal",
    artist: "Ev Ganin",
    tagline: "The reaper of Ossar",
    story:
      "On Ossar the dead do not rest, they queue. He keeps the line moving with one very large knife.",
    traits: [
      { label: "Power", value: "Bone" },
      { label: "Style", value: "Slow, heavy hits" },
      { label: "Build", value: "Huge and hunched" },
      { label: "Wears", value: "Skulls of old kings" },
    ],
    palette: ["#1b1817", "#4d4a49", "#7a332b", "#a5834f", "#d9d6d3", "#f7efdc"],
    details: [
      { caption: "The bone mask", crop: { left: -166, top: -24, width: 401 } },
      { caption: "A knife for harvests", crop: { left: -34, top: -145, width: 196 } },
    ],
  },
  surjo: {
    id: "surjo",
    artist: "Ev Ganin",
    tagline: "The noon of Solkai",
    story:
      "He carries a piece of his sun on a pole, because the rest of it is dying. It still answers him.",
    traits: [
      { label: "Power", value: "Sun" },
      { label: "Style", value: "Reach and light" },
      { label: "Build", value: "Strong and upright" },
      { label: "Wears", value: "Bird mask, black feathers" },
    ],
    palette: ["#17191b", "#4c5a5b", "#a07a4c", "#3f4a30", "#7fb0a4", "#fff3a0"],
    details: [
      { caption: "Mask of the first bird", crop: { left: -53, top: -12, width: 223 } },
      { caption: "A sun on a staff", crop: { left: -263, top: -31, width: 426 } },
    ],
  },
  dipti: {
    id: "dipti",
    artist: "Drakonverse",
    tagline: "The lamp of Aurel",
    story:
      "When Aurel went dark she held out her hand and asked for a light. One came, and it has followed her since.",
    traits: [
      { label: "Power", value: "Light" },
      { label: "Style", value: "Calm, strikes from afar" },
      { label: "Build", value: "Tall and poised" },
      { label: "Wears", value: "Green hood, long cloak" },
    ],
    palette: ["#17130f", "#4d5449", "#6f776a", "#5d3a22", "#d8c7a4", "#fff6cf"],
    details: [
      { caption: "Hood of the vow", crop: { left: -92, top: -47, width: 334 } },
      { caption: "Light without a lamp", crop: { left: -183, top: -4, width: 365 } },
    ],
  },
  raktima: {
    id: "raktima",
    artist: "Ev Ganin",
    tagline: "The storm of Karvos",
    story:
      "Karvos chained her to its core to keep it turning. She broke free and kept the chains.",
    traits: [
      { label: "Power", value: "Blood" },
      { label: "Style", value: "Whips from far away" },
      { label: "Build", value: "Lean and spiked" },
      { label: "Wears", value: "Chains, crimson silk" },
    ],
    palette: ["#151313", "#4a4845", "#8d938f", "#7a342c", "#b8402f", "#e6efd8"],
    details: [
      { caption: "Eyes like embers", crop: { left: -154, top: -24, width: 362 } },
      { caption: "Cuffs of Karvos", crop: { left: -69, top: -185, width: 362 } },
    ],
  },
  timir: {
    id: "timir",
    artist: "Ev Ganin",
    tagline: "The curse of Umbra",
    story:
      "He made a bargain so that Umbra could keep its night sky. The cape came with the bargain.",
    traits: [
      { label: "Power", value: "Hex" },
      { label: "Style", value: "Rushes and brawls" },
      { label: "Build", value: "Heavy and spiked" },
      { label: "Wears", value: "A cape that bites" },
    ],
    palette: ["#141313", "#3f3b39", "#7d7a78", "#5f2f2a", "#8e3b33", "#f2a31c"],
    details: [
      { caption: "The marked face", crop: { left: -105, top: -19, width: 272 } },
      { caption: "Belt of the bargain", crop: { left: -194, top: -218, width: 408 } },
    ],
  },
  chhaya: {
    id: "chhaya",
    tagline: "The hush of Nox",
    story:
      "Nobody on Nox has seen her arrive. They only notice that the room has become quiet.",
    traits: [
      { label: "Power", value: "Shadow" },
      { label: "Style", value: "Glides in, cuts, is gone" },
      { label: "Build", value: "Smoke below the belt" },
      { label: "Wears", value: "A robe older than Nox" },
    ],
    palette: ["#0c0c0a", "#2f2e2b", "#4a4942", "#6b6a5c", "#5a4a2c", "#e6efc0"],
    details: [
      { caption: "Two pale lights", crop: { left: -108, top: -12, width: 330 } },
      { caption: "The long scythe", crop: { left: -100, top: -141, width: 173 } },
    ],
  },
  jyoti: {
    id: "jyoti",
    artist: "Ev Ganin",
    tagline: "The wrath of Elyra",
    story:
      "Elyra prayed for mercy and was sent her. She has not decided yet whether that is the same thing.",
    traits: [
      { label: "Power", value: "Halo" },
      { label: "Style", value: "Great reach, great patience" },
      { label: "Build", value: "Winged and weightless" },
      { label: "Wears", value: "White hood, broken plate" },
    ],
    palette: ["#1d1c1b", "#5d625f", "#8f8674", "#a9b5b4", "#dfe0c8", "#fbfff4"],
    details: [
      { caption: "No face, only light", crop: { left: -90, top: -45, width: 253 } },
      { caption: "Wings of Elyra", crop: { left: 5, top: -50, width: 190 } },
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
