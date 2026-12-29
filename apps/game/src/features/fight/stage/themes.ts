import type { FightStyle } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import type { ElementKey } from "./effect-art";

/** The colors of a hero's element. Phaser needs colors as numbers. */
export interface Theme {
  /** The darkest color, for the heart of a flame or the side of a crystal. */
  deep: number;
  /** The color everyone remembers. */
  main: number;
  /** Lighter, for edges and beams. */
  bright: number;
  /** Almost white, for the hottest place. */
  core: number;
  /** The rim of the crescent behind a strike. */
  smear: number;
}

/** The colors of each hero's effects. */
export const THEMES: Readonly<Record<HeroId, Theme>> = {
  ronjoy: { deep: 0x6b1a16, main: 0xd9561f, bright: 0xf0a93c, core: 0xffe3a6, smear: 0xf0a93c },
  himani: { deep: 0x35566e, main: 0x6b97b3, bright: 0xb4d3e0, core: 0xeef7fa, smear: 0xa9ccdb },
  bijoya: { deep: 0x35345e, main: 0x6d6aa6, bright: 0xe2bb52, core: 0xfbe9b0, smear: 0xb1aed6 },
  kankal: { deep: 0x6f604e, main: 0xb3a487, bright: 0xe2d8c2, core: 0xfbf6ec, smear: 0xe2d8c2 },
  surjo: { deep: 0x1f514a, main: 0x4f9a8b, bright: 0xe3b45c, core: 0xfbe6b4, smear: 0xa3d3c6 },
  dipti: { deep: 0x7a5015, main: 0xc9922f, bright: 0xf2d27e, core: 0xfdf5dc, smear: 0xf2d27e },
  raktima: { deep: 0x4d0d15, main: 0xab1f2c, bright: 0xdd6552, core: 0xf8d3c4, smear: 0xdd7a6c },
  timir: { deep: 0x24401a, main: 0x668f33, bright: 0xb5cf63, core: 0xeff5c2, smear: 0xb5cf7a },
  chhaya: { deep: 0x33214a, main: 0x6b5188, bright: 0xa78cc4, core: 0xe8dcf0, smear: 0xb9a2cf },
  jyoti: { deep: 0x4d6f82, main: 0x95b9cb, bright: 0xdfebf0, core: 0xffffff, smear: 0xcfe1e9 },
};

/** What flies around when a style is used, and whether it rises like flames or falls like ice. */
export const PARTICLES: Readonly<Record<FightStyle, { key: ElementKey; gravity: number }>> = {
  fire: { key: "ember", gravity: -0.22 },
  ice: { key: "ice", gravity: 0.5 },
  storm: { key: "spark", gravity: 0.12 },
};

/** Colors of the stage itself. */
export const STAGE_COLORS = { ink: 0x0d0b0a, white: 0xffffff, flash: 0xe6dccb } as const;
