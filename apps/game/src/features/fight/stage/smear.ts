import type * as Phaser from "phaser";

import type { Weight } from "../engine/types";

import type { Point } from "./matrix";

/** How long a part of the smear stays, in steps. */
const LIFE = 7;
/** Points added between two pictures, because a strike takes only a few. */
const STEPS_BETWEEN = 12;
/** The smear reaches a little beyond the fist, like a blade. */
const REACH = 1.14;
const OUTLINE = 7;
/** Shorter movements would only make its end blunt. */
const MIN_MOVE = 10;
const WIDTH: Readonly<Record<Weight, number>> = { light: 38, heavy: 84, power: 96, super: 110 };
const HALF_TURN = Math.PI;

interface TimedPoint extends Point {
  /** Steps since it was added. */
  age: number;
}

/** The bold crescent behind a fast hand or foot. */
export interface Smear {
  /**
   * Moves it on.
   *
   * @param tip - The hand or foot, or null when nothing moves fast.
   * @param pivot - The middle of the body, which the crescent bends around.
   * @param steps - Steps since the last picture.
   */
  update: (tip: Point | null, pivot: Point, steps: number) => void;
  /** Draws it. The colors go from its edge to its middle. */
  draw: (
    graphics: Phaser.GameObjects.Graphics,
    colors: readonly [number, number, number],
    weight: Weight,
  ) => void;
}

/**
 * Finds points on an arc between two others.
 *
 * @param from - The start.
 * @param to - The end.
 * @param pivot - The middle of the arc.
 * @returns The points, ending with the end.
 */
function bend(from: Point, to: Point, pivot: Point): Point[] {
  const toPolar = ({ x, y }: Point) => ({
    angle: Math.atan2(y - pivot.y, x - pivot.x),
    radius: Math.hypot(x - pivot.x, y - pivot.y),
  });
  const start = toPolar(from);
  const end = toPolar(to);
  let turn = end.angle - start.angle;
  if (turn > HALF_TURN) turn -= HALF_TURN * 2;
  if (turn < -HALF_TURN) turn += HALF_TURN * 2;
  return Array.from({ length: STEPS_BETWEEN }, (_, index) => {
    const share = (index + 1) / STEPS_BETWEEN;
    const angle = start.angle + turn * share;
    const radius = start.radius + (end.radius - start.radius) * share;
    return { x: pivot.x + Math.cos(angle) * radius, y: pivot.y + Math.sin(angle) * radius };
  });
}

/**
 * Creates the smear of one fighter. It follows the real path of the hand or
 * foot, so it fits every attack without drawing each one.
 *
 * @returns The smear.
 */
export function createSmear(): Smear {
  let points: TimedPoint[] = [];

  // Finds both edges of the crescent: thin tail, thick belly, sharp end.
  const getOutline = (width: number, extra: number): Point[] => {
    const upper: Point[] = [];
    const lower: Point[] = [];
    for (const [index, point] of points.entries()) {
      const before = points[index - 1] ?? point;
      const after = points[index + 1] ?? point;
      const length = Math.hypot(after.x - before.x, after.y - before.y) || 1;
      const share = index / (points.length - 1);
      const belly = Math.sin(HALF_TURN * share ** 1.35);
      // The outline gets thinner towards both tips as well.
      const half = (width * belly) / 2 + extra * Math.min(1, belly * 3);
      const nx = (-(after.y - before.y) / length) * half;
      const ny = ((after.x - before.x) / length) * half;
      upper.push({ x: point.x + nx, y: point.y + ny });
      lower.push({ x: point.x - nx, y: point.y - ny });
    }
    return [...upper, ...lower.reverse()];
  };

  const fill = (graphics: Phaser.GameObjects.Graphics, color: number, outline: Point[]) => {
    graphics.fillStyle(color, 1);
    const last = outline.length - 1;
    // In strips, because a crescent is not convex.
    for (let index = 1; index < outline.length / 2; index += 1) {
      const [a, b] = [outline[index - 1], outline[index]];
      const [c, d] = [outline[last - index + 1], outline[last - index]];
      if (!a || !b || !c || !d) continue;
      graphics.fillTriangle(a.x, a.y, b.x, b.y, c.x, c.y);
      graphics.fillTriangle(b.x, b.y, d.x, d.y, c.x, c.y);
    }
  };

  return {
    update: (tip, pivot, steps) => {
      points = points
        .map((point) => ({ ...point, age: point.age + steps }))
        .filter(({ age }) => age < LIFE);
      if (!tip) return;
      const end = {
        x: pivot.x + (tip.x - pivot.x) * REACH,
        y: pivot.y + (tip.y - pivot.y) * REACH,
      };
      const last = points.at(-1);
      if (last && Math.hypot(end.x - last.x, end.y - last.y) < MIN_MOVE) return;
      const path = last ? bend(last, end, pivot) : [end];
      points.push(...path.map((point) => ({ ...point, age: 0 })));
    },
    draw: (graphics, [edge, belly, core], weight) => {
      const [first, last] = [points[0], points.at(-1)];
      if (!first || !last || points.length < STEPS_BETWEEN) return;
      const width = Math.min(
        WIDTH[weight],
        // A short path would become a blob.
        Math.hypot(last.x - first.x, last.y - first.y) * 0.55,
      );
      fill(graphics, edge, getOutline(width, OUTLINE));
      fill(graphics, belly, getOutline(width, 0));
      fill(graphics, core, getOutline(width * 0.72, 0));
    },
  };
}
