import type { FightStyle } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import type { ElementKey } from "./effect-art";

/** The colors of a hero's element. Phaser needs colors as numbers. */
export interface Theme {
  /** The darkest color, for the edge of a piece of ice. */
  deep: number;
  /** The color everyone remembers. */
  main: number;
  /** Lighter, for beams and lightning. */
  bright: number;
  /** Almost white, for the hottest place. */
  core: number;
}

/** The colors of each hero's effects. */
export const THEMES: Readonly<Record<HeroId, Theme>> = {
  orun: { deep: 0x17602f, main: 0x5fb53a, bright: 0xffd76a, core: 0xfff6c4 },
  gorath: { deep: 0x5e1009, main: 0xff4d1c, bright: 0xff9a2e, core: 0xffe9a8 },
  aurelia: { deep: 0x9a6a1c, main: 0xf0c04a, bright: 0xffe9a8, core: 0xfffbe8 },
  kallista: { deep: 0x8a5410, main: 0xf2c01c, bright: 0xffe14d, core: 0xfffbd0 },
  vesper: { deep: 0x8a6420, main: 0xd9b45a, bright: 0xfff0b8, core: 0xfffdf0 },
  himani: { deep: 0x1f5fa8, main: 0x4bb8ee, bright: 0x7fe7ff, core: 0xf2fcff },
  kankal: { deep: 0x6a1c0a, main: 0xff7a1c, bright: 0xffb04a, core: 0xffe9a8 },
  raktima: { deep: 0x4d0612, main: 0xd91f36, bright: 0xff5a6c, core: 0xffd8cc },
  timir: { deep: 0x1c0f5c, main: 0x6a35e0, bright: 0x9f7bff, core: 0xe9e0ff },
  chhaya: { deep: 0x2a1458, main: 0x7a4be0, bright: 0xb18cff, core: 0xf0e6ff },
};

/** What flies around when a style is used, and whether it rises like flames or falls like ice. */
export const PARTICLES: Readonly<Record<FightStyle, { key: ElementKey; gravity: number }>> = {
  fire: { key: "ember", gravity: -0.22 },
  ice: { key: "ice", gravity: 0.5 },
  storm: { key: "spark", gravity: 0.12 },
};

/** Colors of the stage itself. */
export const STAGE_COLORS = { ink: 0x0d0b0a, white: 0xffffff, flash: 0xe6dccb } as const;
