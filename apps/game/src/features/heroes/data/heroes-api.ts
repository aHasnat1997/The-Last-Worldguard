import type { HeroId } from "@/types/hero";

import type { Hero } from "../types";

/** Written by hand, like the heroes themselves. They are the same for every player. */
const HEROES: Readonly<Record<HeroId, Hero>> = {
  orun: {
    id: "orun",
    story:
      "The jungle was silent until he asked it a question. It has answered him every night since, and it is not always kind.",
    traits: [
      { label: "Power", value: "Spirit" },
      { label: "Style", value: "Long staff, calm steps" },
      { label: "Build", value: "Strong and upright" },
      { label: "Wears", value: "Eclipse crown, bone mask" },
    ],
    palette: ["#12140f", "#1f4a2e", "#7a4a22", "#b9975a", "#ffd76a", "#fff3b0"],
    details: [
      { caption: "The eclipse crown", crop: { left: -66, top: -4, width: 330 } },
      { caption: "A sun in rings of stone", crop: { left: -332, top: -99, width: 520 } },
    ],
  },
  gorath: {
    id: "gorath",
    story:
      "Agnis judges its kings by fire. Gorath carries out the sentence, and he has never needed a second swing.",
    traits: [
      { label: "Power", value: "Magma" },
      { label: "Style", value: "Heavy, final swings" },
      { label: "Build", value: "A walking furnace" },
      { label: "Wears", value: "Obsidian horns, ember cape" },
    ],
    palette: ["#0f0c0b", "#2b2523", "#5a1f16", "#a32a1c", "#ff4d1c", "#ffb14a"],
    details: [
      { caption: "Horns of obsidian", crop: { left: -90, top: 0, width: 360 } },
      { caption: "The great axe", crop: { left: -10, top: -255, width: 270 } },
    ],
  },
  chhaya: {
    id: "chhaya",
    story:
      "Nobody has ever seen her arrive. They only notice that the stars went out one by one, and that the room has become quiet.",
    traits: [
      { label: "Power", value: "Shadow" },
      { label: "Style", value: "Glides in, cuts, is gone" },
      { label: "Build", value: "Tall, with no feet to hear" },
      { label: "Wears", value: "A veil, a crown like the moon" },
    ],
    palette: ["#0b0a12", "#1e1730", "#3f2a63", "#6d46b0", "#b18cff", "#e9ddff"],
    details: [
      { caption: "The moon crown", crop: { left: -140, top: 0, width: 345 } },
      { caption: "Two sickles, one chain", crop: { left: -63, top: -250, width: 345 } },
    ],
  },
  kankal: {
    id: "kankal",
    story:
      "They buried him with the sun he worshipped. It kept him warm for a thousand years, and then it woke him up.",
    traits: [
      { label: "Power", value: "Bone" },
      { label: "Style", value: "Slow, heavy cuts" },
      { label: "Build", value: "Huge, and hollow" },
      { label: "Wears", value: "Skulls of old beasts" },
    ],
    palette: ["#17110d", "#4a3626", "#7d2f1c", "#b89a6a", "#e6d9ba", "#ff7a1c"],
    details: [
      { caption: "Antlers of the first hunt", crop: { left: -118, top: 0, width: 314 } },
      { caption: "A sun in the blade", crop: { left: -193, top: -207, width: 345 } },
    ],
  },
  raktima: {
    id: "raktima",
    story:
      "Every thorn in her crown was a promise somebody broke. She remembers all of them, and she has room for more.",
    traits: [
      { label: "Power", value: "Blood" },
      { label: "Style", value: "Whips from far away" },
      { label: "Build", value: "Lean and sharp" },
      { label: "Wears", value: "Red crystal, dark iron" },
    ],
    palette: ["#120b0d", "#3a2227", "#6b1420", "#a8182b", "#ff3355", "#f3d3c7"],
    details: [
      { caption: "The crown of thorns", crop: { left: -150, top: 0, width: 345 } },
      { caption: "A heart of crystal", crop: { left: -177, top: -127, width: 398 } },
    ],
  },
  himani: {
    id: "himani",
    story:
      "She went into the glacier as a queen and came out as its voice. Snow falls wherever she looks.",
    traits: [
      { label: "Power", value: "Ice" },
      { label: "Style", value: "Long reach, control" },
      { label: "Build", value: "Tall and unhurried" },
      { label: "Wears", value: "Fur cloak, crown of ice" },
    ],
    palette: ["#0f1a33", "#1f3f7a", "#4d8fc4", "#7fe7ff", "#c9d6e6", "#f4f8fc"],
    details: [
      { caption: "The crown of ice", crop: { left: -140, top: -22, width: 345 } },
      { caption: "Cut from a glacier", crop: { left: -213, top: -203, width: 345 } },
    ],
  },
  timir: {
    id: "timir",
    story:
      "He looked into the dark for so long that it took his place. The armor still remembers how to fight.",
    traits: [
      { label: "Power", value: "Void" },
      { label: "Style", value: "Rushes and brawls" },
      { label: "Build", value: "Heavy, plated, silent" },
      { label: "Wears", value: "Black plate, a broken ring" },
    ],
    palette: ["#08070d", "#17142a", "#2b2160", "#4d2fb0", "#8a55ff", "#d9ccff"],
    details: [
      { caption: "One line of light", crop: { left: -130, top: -17, width: 345 } },
      { caption: "The wheel of void", crop: { left: -207, top: -267, width: 345 } },
    ],
  },
  aurelia: {
    id: "aurelia",
    story:
      "Her people prayed for mercy and were sent her. She has not decided yet whether that is the same thing.",
    traits: [
      { label: "Power", value: "Light" },
      { label: "Style", value: "Great reach, great patience" },
      { label: "Build", value: "Winged and weightless" },
      { label: "Wears", value: "White hood, broken halo" },
    ],
    palette: ["#5a4a30", "#a88a52", "#d8c08a", "#ffd45c", "#efe6d2", "#fffbe8"],
    details: [
      { caption: "No face, only light", crop: { left: -173, top: -34, width: 345 } },
      { caption: "Four white wings", crop: { left: -45, top: -10, width: 272 } },
    ],
  },
  kallista: {
    id: "kallista",
    story:
      "The sky above her city never clears. She throws the lightning back until it does.",
    traits: [
      { label: "Power", value: "Storm" },
      { label: "Style", value: "Fast, many small hits" },
      { label: "Build", value: "Light and quick" },
      { label: "Wears", value: "Bronze, and a bolt for a crest" },
    ],
    palette: ["#1d1a22", "#3c3a52", "#6b3f22", "#a9713a", "#ffe14d", "#f4ead2"],
    details: [
      { caption: "The bolt she caught", crop: { left: -109, top: -4, width: 323 } },
      { caption: "Shield of the spiral wind", crop: { left: -39, top: -204, width: 323 } },
    ],
  },
  vesper: {
    id: "vesper",
    story:
      "When the last bell rang, everybody left. She stayed to carry it, in case somebody still needs to hear it.",
    traits: [
      { label: "Power", value: "Faith" },
      { label: "Style", value: "Calm, heavy, certain" },
      { label: "Build", value: "Upright under a great weight" },
      { label: "Wears", value: "A dark veil, a ring of bells" },
    ],
    palette: ["#15141a", "#34323d", "#6e5a34", "#b8934a", "#e8dcc0", "#fff0b8"],
    details: [
      { caption: "A veil and small bells", crop: { left: -123, top: -13, width: 345 } },
      { caption: "The bell hammer", crop: { left: -200, top: -79, width: 323 } },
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
