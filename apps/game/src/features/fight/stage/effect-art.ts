import { HERO_KITS } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import { rasterize, type Frame } from "./rasterize";
import { PARTICLES, THEMES } from "./themes";

const INK = "#120E0C";

/** One picture used by the effects. */
interface EffectArt {
  /** The shapes. */
  markup: string;
  /** The part to draw. */
  frame: Frame;
}

/**
 * Describes a square picture around the origin.
 *
 * @param half - Half its size.
 * @returns The frame.
 */
function around(half: number): Frame {
  return { left: -half, top: -half, width: half * 2, height: half * 2 };
}

/** The pictures that look the same for every hero. */
const SHARED_ART = {
  ring: {
    markup: `<circle r="112" fill="none" stroke="#FFFFFF" stroke-width="14"/>`,
    frame: around(124),
  },
  puff: {
    markup: `<path d="M-84 30C-104 6 -84 -22 -58 -18C-56 -52 -18 -62 0 -40C16 -62 54 -54 54 -24C82 -28 100 2 82 28C70 44 -70 46 -84 30Z" fill="#8C8379"/><path d="M-70 20C-84 2 -66 -14 -46 -8C-42 -38 -12 -44 2 -24C16 -42 42 -36 42 -12C62 -14 72 4 62 16C40 26 -50 30 -70 20Z" fill="#BDB3A6"/><path d="M-44 6C-44 -22 -16 -30 -6 -12C-16 -14 -34 -8 -44 6Z" fill="#FFFFFF"/>`,
    frame: around(104),
  },
  needle: {
    markup: `<path d="M-500 0Q0 -11 500 0Q0 11 -500 0Z" fill="#FFFFFF"/>`,
    frame: { left: -502, top: -12, width: 1004, height: 24 },
  },
  speed: {
    markup: `<g fill="${INK}"><path d="M-130 -44L70 -47L70 -42Z"/><path d="M-90 -18L120 -21L120 -15Z"/><path d="M-140 10L90 7L90 13Z"/><path d="M-70 38L110 35L110 41Z"/></g><g fill="#FFFFFF"><path d="M-110 -31L110 -35L110 -28Z"/><path d="M-140 -4L60 -7L60 -1Z"/><path d="M-100 24L128 20L128 28Z"/><path d="M-120 50L50 48L50 53Z"/></g>`,
    frame: { left: -145, top: -56, width: 290, height: 114 },
  },
  rock: {
    markup: `<path d="M-14 8L-10 -10L8 -14L16 2L4 14Z" fill="#756B61" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`,
    frame: around(22),
  },
} as const satisfies Record<string, EffectArt>;

/** The name of a picture that every hero shares. */
type SharedKey = keyof typeof SHARED_ART;

/** What flies around in a hero's own colors. */
export type ElementKey = "ember" | "ice" | "spark";

/** The name of an effect picture on the stage. */
export type EffectKey = SharedKey | `${HeroId}/${ElementKey}`;

/**
 * Turns a color of a theme into one for a drawing.
 *
 * @param color - The color as a number.
 * @returns The color as text.
 */
function toHex(color: number): string {
  return `#${color.toString(16).padStart(6, "0")}`;
}

/**
 * Draws what flies around in the colors of a hero.
 *
 * @param heroId - The hero.
 * @returns The pictures of all styles.
 */
function createElementArt(heroId: HeroId): Record<ElementKey, EffectArt> {
  const theme = THEMES[heroId];
  const [deep, main] = [toHex(theme.deep), toHex(theme.main)];
  const [bright, core] = [toHex(theme.bright), toHex(theme.core)];
  return {
    // Without an outline, because many of them overlap.
    ember: {
      markup: `<path d="M0 -62C10 -36 44 -18 40 18C37 46 18 58 0 58C-18 58 -38 46 -40 18C-42 -6 -20 -14 -18 -36C-8 -30 -4 -44 0 -62Z" fill="${main}"/><path d="M2 -34C10 -10 28 4 25 26C22 44 11 50 0 50C-13 50 -25 42 -25 26C-25 10 -12 4 -9 -12C-2 -10 0 -22 2 -34Z" fill="${bright}"/>`,
      frame: around(64),
    },
    ice: {
      markup: `<path d="M-18 6L-4 -20L18 -6L6 20Z" fill="${core}" stroke="${deep}" stroke-width="4" stroke-linejoin="round"/>`,
      frame: around(26),
    },
    spark: {
      markup: `<path d="M0 -30L6 -6L30 0L6 6L0 30L-6 6L-30 0L-6 -6Z" fill="${bright}"/><path d="M0 -15L3 -3L15 0L3 3L0 15L-3 3L-15 0L-3 -3Z" fill="#FFFFFF"/>`,
      frame: around(32),
    },
  };
}

/** A finished effect picture. */
export interface EffectPicture {
  /** Its name. */
  key: EffectKey;
  /** The picture. */
  canvas: HTMLCanvasElement;
  /** The point it turns around, as a share of its size. */
  origin: { x: number; y: number };
}

/** Pixels per unit. The pictures are drawn smaller than they are made. */
const SCALE = 1;

/**
 * Draws one effect picture.
 *
 * @param key - Its name.
 * @param art - What to draw.
 * @param art.markup - The shapes.
 * @param art.frame - The part to draw.
 * @returns The picture.
 */
async function draw(key: EffectKey, { markup, frame }: EffectArt): Promise<EffectPicture> {
  return {
    key,
    canvas: await rasterize(markup, frame, SCALE),
    origin: { x: -frame.left / frame.width, y: -frame.top / frame.height },
  };
}

/**
 * Draws every effect picture that a fight needs.
 *
 * @param heroIds - The heroes who fight.
 * @returns The pictures.
 */
export function drawEffects(heroIds: readonly HeroId[]): Promise<EffectPicture[]> {
  const sharedKeys = Object.keys(SHARED_ART) as SharedKey[];
  const elements = [...new Set(heroIds)].map((heroId) => {
    const art = createElementArt(heroId);
    const { key } = PARTICLES[HERO_KITS[heroId].style];
    return draw(`${heroId}/${key}`, art[key]);
  });
  return Promise.all([...sharedKeys.map((key) => draw(key, SHARED_ART[key])), ...elements]);
}
