import type { Weight } from "../engine/types";
import { HERO_KITS } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import { between, scatter } from "./effects";
import type { Point } from "./matrix";
import type { Sprites } from "./sprites";
import { STAGE_COLORS, THEMES } from "./themes";

const IMPACT: Readonly<Record<Weight, { size: number; particles: number; speed: number }>> = {
  light: { size: 0.34, particles: 4, speed: 8 },
  heavy: { size: 0.6, particles: 9, speed: 13 },
  power: { size: 0.75, particles: 12, speed: 15 },
  super: { size: 1, particles: 16, speed: 19 },
};
const FULL_CIRCLE = Math.PI * 2;

/** A hit to show. */
export interface Impact {
  /** Who attacked. */
  heroId: HeroId;
  /** Where it landed. */
  point: Point;
  /** How strong it was. */
  weight: Weight;
  /** 1 when the attack went right, -1 when it went left. */
  direction: 1 | -1;
}

/**
 * Lets a needle of light shoot through a point, far beyond the fighters.
 *
 * @param sprites - Where to add the pictures.
 * @param impact - The hit.
 */
function showNeedle(sprites: Sprites, { heroId, point, weight, direction }: Impact): void {
  const angle = direction * between(-0.75, 0.55);
  const size = weight === "heavy" ? 1.3 : 1.9;
  const options = { key: "needle", ...point, angle, alpha: [1, 0.7] } as const;
  sprites.add({
    ...options,
    life: 13,
    size: [size, size * 1.15],
    thin: [3.4, 0.3],
    tint: THEMES[heroId].main,
  });
  sprites.add({ ...options, life: 11, size: [size, size * 1.1], thin: [1.7, 0.1] });
}

/**
 * Shows the fire, ice or lightning of a strong hit.
 *
 * @param sprites - Where to add the pictures.
 * @param impact - The hit.
 */
function showElement(sprites: Sprites, { heroId, point, direction }: Impact): void {
  const { style } = HERO_KITS[heroId];
  if (style === "fire") {
    for (let index = 0; index < 5; index += 1) {
      const angle = between(0, FULL_CIRCLE);
      showSwirl(sprites, heroId, point, {
        vx: Math.cos(angle) * 9 + direction * 5,
        vy: Math.sin(angle) * 8 - 3,
        size: between(0.7, 1.25),
      });
    }
  } else if (style === "ice") {
    for (let index = 0; index < 7; index += 1) {
      const angle = (index / 7) * FULL_CIRCLE + between(-0.3, 0.3);
      sprites.add({
        key: `${heroId}/shard`,
        x: point.x + Math.cos(angle) * 40,
        y: point.y + Math.sin(angle) * 40,
        vx: Math.cos(angle) * 15,
        vy: Math.sin(angle) * 15,
        drag: 0.88,
        angle,
        life: between(16, 24),
        size: [between(0.5, 0.95), 0.2],
      });
    }
  } else {
    sprites.add({ key: `${heroId}/orb`, ...point, life: 10, size: [1.9, 0.2], alpha: [1, 0.4] });
    sprites.add({
      key: "hook",
      ...point,
      life: 14,
      size: [0.7, 1.9],
      alpha: [1, 0],
      tint: THEMES[heroId].bright,
      spin: 0.3,
    });
  }
}

/** How a curl of fire moves. */
export interface Swirl {
  /** Speed to the right. */
  vx: number;
  /** Speed downwards. */
  vy: number;
  /** How big it is. */
  size: number;
}

/**
 * Adds a curl of fire that grows and then breaks up into thin lines.
 *
 * @param sprites - Where to add it.
 * @param heroId - Whose fire.
 * @param point - Where it starts.
 * @param swirl - See {@link Swirl}.
 */
export function showSwirl(
  sprites: Sprites,
  heroId: HeroId,
  { x, y }: Point,
  { vx, vy, size }: Swirl,
): void {
  sprites.add({
    key: `${heroId}/swirl`,
    dissolvesTo: `${heroId}/wisp`,
    x: x + between(-14, 14),
    y: y + between(-14, 14),
    vx,
    vy,
    gravity: -0.12,
    drag: 0.92,
    life: between(22, 34),
    size: [size * 0.6, size * 1.2],
    angle: between(-1.2, 1.2),
    spin: between(-0.035, 0.035),
    mirrored: Math.random() < 0.5,
  });
}

/**
 * Shows an attack that connects.
 *
 * @param sprites - Where to add the pictures.
 * @param impact - The hit.
 */
export function showImpact(sprites: Sprites, impact: Impact): void {
  const { heroId, point, weight } = impact;
  const { size, particles, speed } = IMPACT[weight];
  if (weight !== "light") showNeedle(sprites, impact);
  // A thin hook of light swings around the victim.
  sprites.add({
    key: "hook",
    ...point,
    life: weight === "light" ? 9 : 15,
    size: [size * 1.1, size * 1.9],
    thin: [0.55, 0.3],
    angle: between(0, FULL_CIRCLE),
    spin: between(0.05, 0.12),
    alpha: [1, 0.2],
  });
  sprites.add({
    key: `${heroId}/star`,
    ...point,
    life: 8,
    size: [size, size * 0.5],
    angle: between(-0.5, 0.5),
    pops: true,
  });
  scatter(sprites, heroId, point, { count: particles, speed, size: size * 0.8 });
  if (weight === "power" || weight === "super") showElement(sprites, impact);
}

/**
 * Shows an attack that is stopped.
 *
 * @param sprites - Where to add the pictures.
 * @param point - Where it was stopped.
 */
export function showGuard(sprites: Sprites, point: Point): void {
  sprites.add({ key: "star-guard", ...point, life: 9, size: [0.36, 0.25], pops: true });
  sprites.add({
    key: "ring",
    ...point,
    life: 12,
    size: [0.2, 0.75],
    alpha: [0.9, 0],
    tint: STAGE_COLORS.white,
  });
}

/**
 * Lets smoke roll along the ground.
 *
 * @param sprites - Where to add it.
 * @param point - The place on the ground.
 * @param strength - How much, from 0 to 1.
 * @param direction - Which way it goes: -1, 1, or 0 for both.
 */
export function showDust(
  sprites: Sprites,
  { x, y }: Point,
  strength: number,
  direction: -1 | 0 | 1,
): void {
  const count = Math.round(2 + strength * 9);
  for (let index = 0; index < count; index += 1) {
    const way = direction === 0 ? (index % 2 === 0 ? 1 : -1) : direction;
    sprites.add({
      key: "puff",
      x: x + between(-30, 30) * (1 + strength),
      y: y - 4,
      vx: way * between(1, 4 + strength * 9),
      vy: between(-1.8 - strength * 2, -0.2),
      drag: 0.9,
      life: between(18, 28 + strength * 22),
      size: [0.2 + strength * 0.25, 0.4 + strength * 0.75],
      alpha: [0.95, 0],
      mirrored: Math.random() < 0.5,
    });
  }
}

/**
 * Shows a body crashing into the ground.
 *
 * @param sprites - Where to add the pictures.
 * @param point - The place on the ground.
 */
export function showCrash(sprites: Sprites, point: Point): void {
  showDust(sprites, point, 1, 0);
  sprites.add({ key: "ring", ...point, life: 18, size: [0.3, 3.4], thin: [0.22, 0.12], alpha: [1, 0] });
  // Straight up, like the light above a sword stroke.
  sprites.add({ key: "needle", ...point, life: 14, size: [1.5, 1.7], thin: [2.6, 0.1], angle: -1.48 });
  for (let index = 0; index < 9; index += 1) {
    sprites.add({
      key: "rock",
      x: point.x + between(-50, 50),
      y: point.y,
      vx: between(-11, 11),
      vy: between(-19, -8),
      gravity: 0.95,
      life: between(28, 42),
      size: [between(0.5, 1.2), 0.4],
      alpha: [1, 0.6],
      spin: between(-0.3, 0.3),
    });
  }
}

/**
 * Leaves lines of speed behind a fast body.
 *
 * @param sprites - Where to add them.
 * @param point - The middle of the body.
 * @param angle - The way it moves, in radians.
 */
export function showSpeed(sprites: Sprites, point: Point, angle: number): void {
  sprites.add({
    key: "speed",
    x: point.x - Math.cos(angle) * 110,
    y: point.y - Math.sin(angle) * 110,
    angle,
    life: 13,
    size: [1.25, 1.4],
    thin: [1.2, 0.5],
    alpha: [0.9, 0],
  });
}
