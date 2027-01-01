import { between } from "./effects";
import type { Point } from "./point";
import type { Sprites } from "./sprites";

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
