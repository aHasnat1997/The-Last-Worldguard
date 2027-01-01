import type { HeroId } from "@The-Last-Worldguard/characters/lore";

import type { HeroStaging } from "./scene-data";

/** Where a text can stand. On phones all but the middle ones are below or above the hero. */
export type TextPlace =
  | "left"
  | "right"
  | "center"
  | "top"
  | "bottom"
  | "top-left"
  | "top-right"
  | "low-left"
  | "low-right"
  | "split"
  | "base";

/** A piece of what is told about a hero. "motto" is the quote in huge letters. */
export type Piece = "name" | "motto" | "quote" | "story" | "planet" | "link";

/** One text that comes and goes. */
interface HeroText {
  /** When it comes, as a share of the chapter. */
  from: number;
  /** When it goes. */
  to: number;
  /** Where it stands. */
  at: TextPlace;
  /** How far it is moved in from the edge, in hundredths of the window. */
  indent?: number;
  /** What it says. "split" and "base" have two columns, all others one. */
  columns: readonly (readonly Piece[])[];
}

/** How a hero is shown on the start page. */
export interface HeroLayout {
  /** What the stage does. */
  staging: HeroStaging;
  /** The texts. Two at once would cover each other on phones. */
  texts: readonly HeroText[];
}

const LEVEL = { x: 0, y: 0, z: 0 };
const UPRIGHT = Math.PI / 2;

/** Ten heroes, ten ways to meet them. */
export const HERO_LAYOUTS: Readonly<Record<HeroId, HeroLayout>> = {
  // Calm and clear: the hero on the right, the story on the left, and slowly nearer.
  orun: {
    staging: {
      hero: { from: { x: 1.65, z: -6 }, to: { x: 1.65, z: -6 }, size: 2.95, isMirrored: true },
      name: { from: { x: 0.9, y: 0.95 }, to: { x: -0.9, y: 0.95 }, z: -9.2, size: 1, turn: 0, until: 0.3 },
      camera: { from: LEVEL, to: { x: 0, y: 0, z: -0.6 }, until: 1.1 },
      acting: { from: 0.1, to: 0.8 },
      isTextAbove: false,
    },
    texts: [
      { from: 0.05, to: 0.36, at: "left", columns: [["name"]] },
      { from: 0.37, to: 0.67, at: "left", columns: [["story"]] },
      { from: 0.68, to: 1, at: "left", columns: [["planet", "quote", "link"]] },
    ],
  },
  // A giant in the middle, seen from his feet. The camera steps back in front of him.
  gorath: {
    staging: {
      hero: { from: { x: 0, z: -6 }, to: { x: 0, z: -6 }, size: 3.7, isMirrored: false },
      name: { from: { x: 0, y: 0.6 }, to: { x: 0, y: 1.3 }, z: -9.2, size: 1.2, turn: 0, until: 0.62 },
      camera: { from: { x: 0, y: -0.7, z: -2.2 }, to: { x: 0, y: 0, z: 0.1 }, until: 1.1 },
      acting: { from: 0.12, to: 0.82 },
      isTextAbove: false,
    },
    texts: [
      { from: 0.05, to: 0.34, at: "low-left", columns: [["name"]] },
      { from: 0.36, to: 0.66, at: "low-right", columns: [["story"]] },
      { from: 0.69, to: 1, at: "low-left", columns: [["planet", "quote", "link"]] },
    ],
  },
  // The moon goes down: first her words, and her name stands upright at the edge.
  chhaya: {
    staging: {
      hero: { from: { x: -1.75, z: -6 }, to: { x: -1.75, z: -6 }, size: 2.8, isMirrored: false },
      name: { from: { x: 5, y: 0.7 }, to: { x: 5, y: 0.7 }, z: -9.2, size: 0.42, turn: UPRIGHT, until: 1 },
      camera: { from: { x: 0, y: 0.9, z: -0.3 }, to: LEVEL, until: 0.5 },
      acting: { from: 0.14, to: 0.84 },
      isTextAbove: true,
    },
    texts: [
      { from: 0.04, to: 0.32, at: "right", indent: 9, columns: [["motto"]] },
      { from: 0.34, to: 0.64, at: "right", indent: 9, columns: [["name", "story"]] },
      { from: 0.67, to: 1, at: "low-right", indent: 9, columns: [["planet", "link"]] },
    ],
  },
  // A king on his throne: everything is even on both sides, and his name rises like the sun above him.
  kankal: {
    staging: {
      hero: { from: { x: 0, z: -6 }, to: { x: 0, z: -6 }, size: 2.95, isMirrored: false },
      name: { from: { x: 0, y: 1.55 }, to: { x: 0, y: 2.1 }, z: -9.6, size: 0.95, turn: 0, until: 1 },
      camera: { from: { x: 0, y: 0, z: 0.3 }, to: { x: 0, y: 0, z: -0.3 }, until: 1.1 },
      acting: { from: 0.1, to: 0.8 },
      isTextAbove: false,
    },
    texts: [
      { from: 0.05, to: 0.46, at: "split", columns: [["name"], ["quote"]] },
      { from: 0.5, to: 1, at: "split", columns: [["story"], ["planet", "link"]] },
    ],
  },
  // A dance: the camera passes her from one side to the other, and the text changes places with her.
  raktima: {
    staging: {
      hero: { from: { x: 0, z: -6 }, to: { x: 0, z: -6 }, size: 2.85, isMirrored: false },
      name: { from: { x: 2.4, y: 0.9 }, to: { x: -2.4, y: 0.9 }, z: -9.2, size: 0.95, turn: 0, until: 0.6 },
      camera: { from: { x: 1.9, y: 0, z: -0.2 }, to: { x: -1.9, y: 0, z: -0.2 }, until: 1.1 },
      acting: { from: 0.08, to: 0.86 },
      isTextAbove: false,
    },
    texts: [
      { from: 0.03, to: 0.33, at: "right", columns: [["name", "quote"]] },
      { from: 0.38, to: 0.62, at: "bottom", columns: [["story"]] },
      { from: 0.68, to: 1, at: "left", columns: [["planet", "link"]] },
    ],
  },
  // Cold and wide: she stands far to the side, and her words have the whole sky.
  himani: {
    staging: {
      hero: { from: { x: 2.3, z: -6.2 }, to: { x: 1.9, z: -5.9 }, size: 2.7, isMirrored: true },
      name: { from: { x: 0, y: 2 }, to: { x: 0, y: 2.6 }, z: -10, size: 1.2, turn: 0, until: 0 },
      camera: { from: { x: 0.5, y: 0.25, z: 0 }, to: LEVEL, until: 1.1 },
      acting: { from: 0.12, to: 0.8 },
      isTextAbove: true,
    },
    texts: [
      { from: 0.04, to: 0.34, at: "top-left", columns: [["motto"]] },
      { from: 0.37, to: 0.67, at: "base", columns: [["name"], ["story"]] },
      { from: 0.7, to: 1, at: "low-left", columns: [["planet", "link"]] },
    ],
  },
  // Out of the void: far away and small at first, and then he stands right in front of you.
  timir: {
    staging: {
      hero: { from: { x: 0, z: -11 }, to: { x: 0, z: -5.4 }, size: 2.9, isMirrored: false },
      name: { from: { x: 0, y: -0.05 }, to: { x: 0, y: 0.9 }, z: -11.5, size: 1.25, turn: 0, until: 0.3 },
      camera: { from: LEVEL, to: { x: 0, y: -0.05, z: 0 }, until: 1.1 },
      acting: { from: 0.25, to: 0.9 },
      isTextAbove: true,
    },
    texts: [
      { from: 0.03, to: 0.3, at: "top", columns: [["name"]] },
      { from: 0.34, to: 0.64, at: "low-right", columns: [["story"]] },
      { from: 0.68, to: 1, at: "low-left", columns: [["quote", "planet", "link"]] },
    ],
  },
  // She falls: the camera comes down out of the sky until it finds her.
  aurelia: {
    staging: {
      hero: { from: { x: -1.3, z: -6 }, to: { x: -1.3, z: -6 }, size: 2.95, isMirrored: false },
      name: { from: { x: 0, y: 3.1 }, to: { x: 0, y: 1.6 }, z: -9.6, size: 1.05, turn: 0, until: 0.34 },
      camera: { from: { x: 0, y: 2.1, z: 0 }, to: { x: 0, y: -0.1, z: -0.2 }, until: 0.5 },
      acting: { from: 0.2, to: 0.84 },
      isTextAbove: true,
    },
    texts: [
      { from: 0.03, to: 0.32, at: "bottom", columns: [["name"]] },
      { from: 0.37, to: 0.66, at: "top-right", columns: [["quote", "story"]] },
      { from: 0.69, to: 1, at: "low-right", columns: [["planet", "link"]] },
    ],
  },
  // Like her lightning, the texts strike down the window in steps.
  kallista: {
    staging: {
      hero: { from: { x: 2, z: -7.4 }, to: { x: 1.9, z: -5.8 }, size: 2.8, isMirrored: true },
      name: { from: { x: -2.6, y: -0.9 }, to: { x: 2.4, y: 1.6 }, z: -9.4, size: 0.95, turn: 0.2, until: 0.5 },
      camera: { from: { x: -0.4, y: 0.1, z: 0 }, to: { x: 0.1, y: 0, z: 0 }, until: 1.1 },
      acting: { from: 0.06, to: 0.78 },
      isTextAbove: false,
    },
    texts: [
      { from: 0.04, to: 0.31, at: "top-left", columns: [["name"]] },
      { from: 0.34, to: 0.62, at: "left", indent: 7, columns: [["motto", "story"]] },
      { from: 0.66, to: 1, at: "low-left", indent: 16, columns: [["planet", "link"]] },
    ],
  },
  // A service at the altar: her words above, she in the middle, and the blessing at her sides.
  vesper: {
    staging: {
      hero: { from: { x: 0, z: -7.6 }, to: { x: 0, z: -6 }, size: 2.75, isMirrored: false },
      name: { from: { x: 0, y: -0.5 }, to: { x: 0, y: -0.5 }, z: -9.2, size: 1.05, turn: 0, until: 0.36 },
      camera: { from: { x: 0, y: 0.35, z: 0 }, to: { x: 0, y: 0, z: 0 }, until: 1.1 },
      acting: { from: 0.12, to: 0.82 },
      isTextAbove: true,
    },
    texts: [
      { from: 0.04, to: 0.33, at: "top", columns: [["motto"]] },
      { from: 0.37, to: 0.68, at: "split", columns: [["name"], ["story"]] },
      { from: 0.71, to: 1, at: "low-right", columns: [["planet", "link"]] },
    ],
  },
};
