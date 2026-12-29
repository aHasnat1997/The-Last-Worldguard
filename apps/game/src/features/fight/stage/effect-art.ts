import { HERO_KITS, type FightStyle } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import { rasterize, type Frame } from "./rasterize";
import { THEMES } from "./themes";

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

const STAR =
  "M0 -140L26 -62L92 -104L66 -34L144 -20L74 18L112 86L38 56L14 138L-20 62L-86 104L-60 30L-138 14L-66 -18L-108 -88L-34 -58Z";
const STAR_CORE =
  "M0 -82L16 -36L56 -58L38 -16L84 -8L42 14L62 50L22 34L8 80L-12 36L-50 58L-36 18L-80 8L-40 -12L-62 -50L-20 -34Z";

const SWIRL =
  "M-60 72C-104 22 -74 -30 -22 -42C12 -50 22 -82 -8 -114C54 -102 74 -50 42 -14C84 -18 104 -48 92 -82C136 -30 112 42 60 68C18 88 6 50 36 28C0 28 -26 46 -14 78C-34 88 -50 84 -60 72Z";

/**
 * Draws the star that shows where a hit lands.
 *
 * @param outer - The outer color.
 * @param inner - The inner color.
 * @returns The picture.
 */
function star(outer: string, inner: string): EffectArt {
  return {
    markup: `<g stroke-linejoin="round"><path d="${STAR}" fill="${outer}" stroke="${INK}" stroke-width="8"/><path d="${STAR_CORE}" fill="${inner}"/></g>`,
    frame: around(155),
  };
}

/** The pictures that look the same for every hero. */
const SHARED_ART = {
  "star-guard": star("#A39A8C", "#FFFFFF"),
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
  hook: {
    markup: `<path d="M-128 46C-150 -80 -40 -140 40 -118C110 -98 140 -30 122 40C112 -30 78 -84 24 -98C-50 -116 -120 -60 -128 46Z" fill="#FFFFFF"/>`,
    frame: around(150),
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

/** The name of a picture that is drawn in a hero's own colors. */
export type ElementKey =
  | "star"
  | "flame"
  | "ember"
  | "swirl"
  | "wisp"
  | "bird"
  | "wing"
  | "shard"
  | "spike"
  | "ice"
  | "spark"
  | "orb";

/** The name of an effect picture on the stage. */
export type EffectKey = SharedKey | `${HeroId}/${ElementKey}`;

/** The pictures each style needs. */
const STYLE_KEYS: Readonly<Record<FightStyle, readonly ElementKey[]>> = {
  fire: ["star", "flame", "ember", "swirl", "wisp", "bird", "wing"],
  ice: ["star", "shard", "spike", "ice"],
  storm: ["star", "spark", "orb"],
};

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
 * Draws a hero's pictures in the colors of their element.
 *
 * @param heroId - The hero.
 * @returns The pictures of all styles.
 */
function createElementArt(heroId: HeroId): Record<ElementKey, EffectArt> {
  const theme = THEMES[heroId];
  const [deep, main] = [toHex(theme.deep), toHex(theme.main)];
  const [bright, core] = [toHex(theme.bright), toHex(theme.core)];
  return {
    star: star(main, core),
    flame: {
      markup: `<path d="M0 -62C10 -36 44 -18 40 18C37 46 18 58 0 58C-18 58 -38 46 -40 18C-42 -6 -20 -14 -18 -36C-8 -30 -4 -44 0 -62Z" fill="${main}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/><path d="M2 -22C8 -4 24 4 22 24C20 42 10 48 0 48C-12 48 -22 40 -22 24C-22 10 -10 6 -8 -8C-2 -6 0 -12 2 -22Z" fill="${bright}"/><path d="M0 12C6 20 12 24 10 34C8 42 -8 42 -10 34C-12 26 -4 22 0 12Z" fill="${core}"/>`,
      frame: around(68),
    },
    // Without an outline, because many of them overlap.
    ember: {
      markup: `<path d="M0 -62C10 -36 44 -18 40 18C37 46 18 58 0 58C-18 58 -38 46 -40 18C-42 -6 -20 -14 -18 -36C-8 -30 -4 -44 0 -62Z" fill="${main}"/><path d="M2 -34C10 -10 28 4 25 26C22 44 11 50 0 50C-13 50 -25 42 -25 26C-25 10 -12 4 -9 -12C-2 -10 0 -22 2 -34Z" fill="${bright}"/>`,
      frame: around(64),
    },
    // A curl of fire: dark inside, bright at the edge.
    swirl: {
      markup: `<defs><radialGradient id="g" cx=".5" cy=".5" r=".55"><stop offset="0" stop-color="${deep}"/><stop offset=".5" stop-color="${main}"/><stop offset="1" stop-color="${main}"/></radialGradient></defs><g stroke-linejoin="round"><path d="${SWIRL}" fill="none" stroke="${main}" stroke-opacity=".45" stroke-width="26"/><path d="${SWIRL}" fill="url(#g)" stroke="${bright}" stroke-width="11"/><path d="${SWIRL}" fill="none" stroke="${core}" stroke-width="3.5"/></g>`,
      frame: around(142),
    },
    // What is left of the curl when it goes out.
    wisp: {
      markup: `<path d="${SWIRL}" fill="none" stroke="${main}" stroke-width="13" stroke-linejoin="round"/><path d="${SWIRL}" fill="none" stroke="${bright}" stroke-width="6" stroke-linejoin="round" stroke-dasharray="70 18"/>`,
      frame: around(142),
    },
    bird: {
      markup: `<path d="M-420 10C-340 -10 -300 -30 -220 -20C-290 -60 -330 -60 -400 -90C-290 -100 -200 -60 -130 -30C-40 -80 60 -90 130 -80C150 -130 190 -160 160 -210C210 -190 220 -180 232 -160C236 -190 226 -210 216 -236C270 -200 290 -160 300 -130C330 -122 372 -104 396 -50C370 -70 340 -72 312 -66C300 10 180 100 40 104C-40 106 -110 100 -160 110C-230 124 -290 160 -380 150C-320 130 -290 100 -260 70C-320 70 -370 50 -420 10Z" fill="${main}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M-250 30C-150 -10 -20 -40 140 -44C200 -50 220 -110 270 -104C300 -96 300 -50 270 -10C200 60 90 78 -20 76C-120 74 -190 70 -250 30Z" fill="${bright}"/><path d="M-80 30C20 0 120 -4 200 -20C150 36 30 50 -80 30Z" fill="${core}"/><path d="M250 -92L292 -74L262 -62Z" fill="${INK}"/>`,
      frame: { left: -430, top: -245, width: 835, height: 405 },
    },
    wing: {
      markup: `<path d="M50 10C70 -110 60 -250 0 -390C0 -330 -20 -300 -34 -270C-60 -340 -100 -400 -170 -450C-150 -390 -160 -350 -170 -320C-210 -370 -260 -400 -330 -420C-280 -360 -280 -320 -290 -290C-320 -310 -360 -320 -400 -320C-300 -240 -240 -120 -90 10Z" fill="${main}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/><path d="M24 0C40 -100 30 -200 6 -290C0 -240 -20 -210 -40 -190C-70 -250 -100 -300 -140 -340C-130 -290 -140 -260 -150 -230C-190 -270 -220 -290 -270 -310C-230 -230 -160 -90 -50 0Z" fill="${bright}"/><path d="M0 0C10 -60 0 -110 -20 -150C-40 -120 -60 -120 -90 -140C-80 -80 -50 -30 -20 0Z" fill="${core}"/>`,
      frame: { left: -412, top: -465, width: 490, height: 485 },
    },
    shard: {
      markup: `<g stroke-linejoin="round"><path d="M-92 0L-30 -34L96 0L-30 34Z" fill="${bright}" stroke="${INK}" stroke-width="7"/><path d="M-84 -2L-30 -28L90 -1L-24 -2Z" fill="${core}"/><path d="M-30 30L-24 -2L90 1Z" fill="${main}"/></g>`,
      frame: around(104),
    },
    spike: {
      markup: `<g stroke-linejoin="round" stroke="${INK}" stroke-width="7"><path d="M-78 0L-92 -120L-40 -196L-24 0Z" fill="${main}"/><path d="M78 0L104 -90L64 -168L26 0Z" fill="${deep}"/><path d="M-46 0L-50 -206L10 -330L46 -190L42 0Z" fill="${bright}"/></g><path d="M-44 -204L9 -320L0 -180L-10 -4L-42 -4Z" fill="${core}"/><path d="M-86 -118L-42 -186L-58 -70Z" fill="${core}"/><path d="M78 -92L66 -154L90 -92Z" fill="${bright}"/>`,
      frame: { left: -115, top: -345, width: 235, height: 352 },
    },
    ice: {
      markup: `<path d="M-18 6L-4 -20L18 -6L6 20Z" fill="${core}" stroke="${deep}" stroke-width="4" stroke-linejoin="round"/>`,
      frame: around(26),
    },
    spark: {
      markup: `<path d="M0 -30L6 -6L30 0L6 6L0 30L-6 6L-30 0L-6 -6Z" fill="${bright}"/><path d="M0 -15L3 -3L15 0L3 3L0 15L-3 3L-15 0L-3 -3Z" fill="#FFFFFF"/>`,
      frame: around(32),
    },
    orb: {
      markup: `<circle r="60" fill="${main}"/><circle r="44" fill="${bright}"/><circle r="28" fill="#FFFFFF"/>`,
      frame: around(64),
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
  const elements = [...new Set(heroIds)].flatMap((heroId) => {
    const art = createElementArt(heroId);
    return STYLE_KEYS[HERO_KITS[heroId].style].map((key) => draw(`${heroId}/${key}`, art[key]));
  });
  return Promise.all([...sharedKeys.map((key) => draw(key, SHARED_ART[key])), ...elements]);
}
