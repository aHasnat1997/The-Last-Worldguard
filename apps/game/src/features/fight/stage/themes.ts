import type { EffectKey } from "./effect-art";
import type { HeroId } from "@/types/hero";

/** The look of a hero's element. Phaser needs colors as numbers. */
export interface ElementTheme {
  /** The outer color of trails and glows. */
  main: number;
  /** The bright middle. */
  core: number;
  /** The rim of the crescent behind a strike. */
  smear: number;
  /** The star of a hit. */
  star: EffectKey;
  /** What flies around. */
  particle: EffectKey;
  /** Whether particles rise like flames or fall like ice. */
  gravity: number;
}

/** The effects of each hero. */
export const THEMES: Readonly<Record<HeroId, ElementTheme>> = {
  rudro: { main: 0xf26a1b, core: 0xfff0a0, smear: 0xffc21a, star: "star-rudro", particle: "ember", gravity: -0.22 },
  tushar: { main: 0x4fa3e3, core: 0xeffdff, smear: 0x7fe0f7, star: "star-tushar", particle: "ice", gravity: 0.5 },
  bijli: { main: 0x6f63f5, core: 0xffd42e, smear: 0xb9a8ff, star: "star-bijli", particle: "spark", gravity: 0.12 },
};

/** Colors of the stage itself. */
export const STAGE_COLORS = { ink: 0x0e0830, white: 0xffffff, flash: 0xf4f0ff } as const;
