import type * as Phaser from "phaser";

import { HERO_KITS } from "../engine/hero-kits";
import type { HeroId } from "@/types/hero";

import type { Point } from "./matrix";
import type { Sprites } from "./sprites";
import { PARTICLES, STAGE_COLORS, THEMES } from "./themes";

const FULL_CIRCLE = Math.PI * 2;

/**
 * Picks a number between two others.
 *
 * @param from - The lowest result.
 * @param to - The highest result.
 * @returns A random number.
 */
export function between(from: number, to: number): number {
  return from + Math.random() * (to - from);
}

/**
 * Lets particles of a hero's element fly out of a point.
 *
 * @param sprites - Where to add them.
 * @param heroId - Whose element.
 * @param point - Where they start.
 * @param options - How many, how fast, how big and which way.
 * @param options.count - How many.
 * @param options.speed - The highest speed.
 * @param options.size - The size at the start.
 * @param options.angle - The middle direction. All around if left out.
 * @param options.spread - How far directions differ from the middle one.
 */
export function scatter(
  sprites: Sprites,
  heroId: HeroId,
  { x, y }: Point,
  options: { count: number; speed: number; size?: number; angle?: number; spread?: number },
): void {
  const { key, gravity } = PARTICLES[HERO_KITS[heroId].style];
  const pointsAhead = key === "ember";
  const { count, speed, size = 0.5, angle = 0, spread = FULL_CIRCLE } = options;
  for (let index = 0; index < count; index += 1) {
    const direction = angle + between(-spread / 2, spread / 2);
    const pace = between(speed * 0.35, speed);
    sprites.add({
      key: `${heroId}/${key}`,
      x,
      y,
      vx: Math.cos(direction) * pace,
      vy: Math.sin(direction) * pace,
      gravity,
      drag: 0.93,
      life: between(16, 30),
      size: [size * between(0.7, 1.2), 0.08],
      // Tongues of fire point the way they fly.
      angle: pointsAhead ? direction + Math.PI / 2 : between(0, FULL_CIRCLE),
      spin: pointsAhead ? 0 : between(-0.2, 0.2),
    });
  }
}

/** What is needed to draw a flash of lightning. */
export interface Lightning {
  /** Whose colors it has. */
  heroId: HeroId;
  /** One end. */
  from: Point;
  /** The other end. */
  to: Point;
  /** How thick it is. */
  width: number;
  /** How far it strays from a straight line. */
  jitter: number;
}

/**
 * Draws a flash of lightning with a new random shape each time.
 *
 * @param graphics - Where to draw.
 * @param lightning - See {@link Lightning}.
 */
export function drawLightning(
  graphics: Phaser.GameObjects.Graphics,
  { heroId, from, to, width, jitter }: Lightning,
): void {
  const count = Math.max(3, Math.round(Math.hypot(to.x - from.x, to.y - from.y) / 60));
  const points = Array.from({ length: count + 1 }, (_, index) => {
    const share = index / count;
    const isEnd = index === 0 || index === count;
    return {
      x: from.x + (to.x - from.x) * share + (isEnd ? 0 : between(-jitter, jitter)),
      y: from.y + (to.y - from.y) * share + (isEnd ? 0 : between(-jitter, jitter)),
    };
  });
  const { main, bright } = THEMES[heroId];
  for (const [scale, color] of [
    [2.4, main],
    [1.3, bright],
    [0.5, STAGE_COLORS.white],
  ] as const) {
    graphics.lineStyle(width * scale, color, scale > 2 ? 0.55 : 1);
    graphics.beginPath();
    for (const [index, { x, y }] of points.entries()) {
      if (index === 0) graphics.moveTo(x, y);
      else graphics.lineTo(x, y);
    }
    graphics.strokePath();
  }
}
