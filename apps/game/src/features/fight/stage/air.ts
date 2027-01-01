import type { AirName } from "@/lib/data/grounds";

import { WORLD } from "./camera";
import { mix } from "./numbers";

/** The picture of one floating thing. All are white and get their color later. */
export type MoteShape = "glow" | "flake" | "shard" | "feather" | "streak";

/** How the air of a place looks and moves. Speeds are in pixels per step. */
export interface Air {
  /** What floats. */
  shape: MoteShape;
  /** How many there are. At most {@link MOST_MOTES}. */
  count: number;
  /** Their colors. */
  colors: readonly number[];
  /** The smallest and the largest size, in pixels. */
  size: readonly [number, number];
  /** Where the air carries them. */
  drift: { readonly x: number; readonly y: number };
  /** How far they swing to both sides, and how fast. */
  sway: { readonly range: number; readonly speed: number };
  /** How fast they turn, in radians per step. Zero lets them point where they fly. */
  spin: number;
  /** How visible they are at most. */
  alpha: number;
  /** How much of that comes and goes, from 0 to 1. */
  flicker: number;
  /** Whether they shine. On a bright place nothing would be left of them. */
  glows: boolean;
}

/** The most things that float at once. Few enough for a phone. */
export const MOST_MOTES = 70;
/** How far outside the picture things leave and come back, so nobody sees it. */
const MARGIN = 80;
/** This share of them floats in front of the fighters. */
const FRONT_SHARE = 0.12;
/** Things in front are larger and fainter, so they never hide a fighter. */
const FRONT = { size: 1.7, alpha: 0.55 } as const;
/** The farthest things are smaller and slower than the nearest. */
const FAR = 0.45;
/** Up and down is a different rhythm, so nothing moves in circles. */
const RISE_RHYTHM = 0.73;
const TURN = Math.PI * 2;

/** The air of every hand-drawn place. */
export const AIRS: Readonly<Record<AirName, Air>> = {
  fireflies: {
    shape: "glow", count: 34, colors: [0xd8f27a, 0xffe08a, 0x8df0a8], size: [8, 20],
    drift: { x: 0.12, y: -0.1 }, sway: { range: 70, speed: 0.011 }, spin: 0, alpha: 0.9, flicker: 1, glows: true,
  },
  embers: {
    shape: "glow", count: 60, colors: [0xff7a2a, 0xffb347, 0xff4a1c], size: [5, 15],
    drift: { x: 0.5, y: -1.7 }, sway: { range: 26, speed: 0.03 }, spin: 0, alpha: 0.95, flicker: 0.5, glows: true,
  },
  moondust: {
    shape: "glow", count: 50, colors: [0xb18cff, 0xe2d2ff, 0x7f5be0], size: [5, 15],
    drift: { x: -0.25, y: -0.4 }, sway: { range: 34, speed: 0.012 }, spin: 0, alpha: 0.8, flicker: 0.8, glows: true,
  },
  sand: {
    shape: "streak", count: 60, colors: [0xe8b878, 0xc98a4a, 0xf3d3a0], size: [18, 54],
    drift: { x: 8, y: 0.5 }, sway: { range: 12, speed: 0.05 }, spin: 0, alpha: 0.42, flicker: 0.5, glows: false,
  },
  bloodglass: {
    shape: "shard", count: 44, colors: [0xff3355, 0xff7a8c, 0xc4122f], size: [6, 17],
    drift: { x: 0.2, y: -0.8 }, sway: { range: 22, speed: 0.015 }, spin: 0.02, alpha: 0.85, flicker: 0.6, glows: true,
  },
  snow: {
    shape: "flake", count: 70, colors: [0xffffff, 0xe4f6ff], size: [5, 14],
    drift: { x: -0.9, y: 1.9 }, sway: { range: 30, speed: 0.02 }, spin: 0, alpha: 0.9, flicker: 0, glows: false,
  },
  void: {
    shape: "shard", count: 46, colors: [0x8a5cff, 0x4b2fb0, 0xc9b5ff], size: [5, 16],
    drift: { x: 0.35, y: -0.6 }, sway: { range: 18, speed: 0.01 }, spin: 0.012, alpha: 0.8, flicker: 0.7, glows: true,
  },
  feathers: {
    shape: "feather", count: 20, colors: [0xffffff, 0xfff1cf], size: [22, 44],
    drift: { x: 0.5, y: 0.8 }, sway: { range: 60, speed: 0.016 }, spin: 0.009, alpha: 0.9, flicker: 0, glows: false,
  },
  storm: {
    shape: "streak", count: 70, colors: [0xaebbd0, 0x8292ad], size: [40, 90],
    drift: { x: -7, y: 26 }, sway: { range: 0, speed: 0 }, spin: 0, alpha: 0.4, flicker: 0, glows: false,
  },
  incense: {
    shape: "glow", count: 50, colors: [0xffd670, 0xfff0bd, 0xe0a83c], size: [6, 15],
    drift: { x: 0.18, y: -0.22 }, sway: { range: 36, speed: 0.01 }, spin: 0, alpha: 0.9, flicker: 0.8, glows: true,
  },
};

/** What makes one floating thing different from the others. All are shares from 0 to 1. */
export interface Mote {
  /** Where it starts, from left to right. */
  x: number;
  /** Where it starts, from top to bottom. */
  y: number;
  /** How near it is. */
  nearness: number;
  /** Where in its swing it starts. */
  phase: number;
  /** Which color it has. */
  hue: number;
  /** Whether it floats in front of the fighters. */
  isFront: boolean;
}

/** How to draw a floating thing at one moment. */
export interface MotePose {
  /** The middle in the world. */
  x: number;
  /** The middle in the world. */
  y: number;
  /** The size in pixels. */
  size: number;
  /** The turn in radians. */
  angle: number;
  /** How visible it is. */
  alpha: number;
}

/**
 * Creates the things that float. Every place uses the same ones in its own way.
 *
 * @param random - Gives numbers from 0 to 1.
 * @returns As many as {@link MOST_MOTES}.
 */
export function createMotes(random: () => number): readonly Mote[] {
  return Array.from({ length: MOST_MOTES }, () => ({
    x: random(),
    y: random(),
    nearness: random(),
    phase: random(),
    hue: random(),
    isFront: random() < FRONT_SHARE,
  }));
}

/**
 * Brings a position that left on one side back in on the other.
 *
 * @param value - The position.
 * @param length - The length of the world in this direction.
 * @returns A position in the world or just outside.
 */
function wrap(value: number, length: number): number {
  const whole = length + MARGIN * 2;
  return ((((value + MARGIN) % whole) + whole) % whole) - MARGIN;
}

/**
 * Finds where a floating thing is. This depends only on the time, so nothing
 * has to be remembered from picture to picture.
 *
 * @param air - The air it floats in.
 * @param mote - The thing.
 * @param clock - Steps since the start.
 * @returns How to draw it.
 */
export function placeMote(air: Air, mote: Mote, clock: number): MotePose {
  const { drift, sway, spin, flicker } = air;
  const speed = mix(FAR, 1, mote.nearness);
  const phase = mote.phase * TURN;
  const swing = clock * sway.speed + phase;
  const pulse = (1 + Math.sin(swing * 2)) / 2;
  const [small, large] = air.size;
  return {
    x: wrap(mote.x * WORLD.width + drift.x * speed * clock + Math.sin(swing) * sway.range, WORLD.width),
    y: wrap(
      mote.y * WORLD.height + drift.y * speed * clock + (Math.cos(swing * RISE_RHYTHM) * sway.range) / 2,
      WORLD.height,
    ),
    size: mix(small, large, mote.nearness) * (mote.isFront ? FRONT.size : 1),
    angle: spin === 0 ? Math.atan2(drift.y, drift.x) : phase + clock * spin,
    alpha: air.alpha * (1 - flicker * pulse) * (mote.isFront ? FRONT.alpha : 1),
  };
}

/** One far lightning: it swells, dips and fades. Slow and weak, so it never flashes hard. */
const LIGHTNING = { every: 520, length: 70, strength: 0.13, dips: 2 } as const;

/**
 * Tells how much far lightning brightens the sky.
 *
 * @param clock - Steps since the start.
 * @returns A share from 0 to 1, mostly 0.
 */
export function getLightning(clock: number): number {
  const age = (clock % LIGHTNING.every) / LIGHTNING.length;
  if (age >= 1) return 0;
  const waves = 0.6 + 0.4 * Math.cos(age * TURN * LIGHTNING.dips);
  return LIGHTNING.strength * Math.sin(age * Math.PI) * waves;
}
