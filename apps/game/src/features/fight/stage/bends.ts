import type { Matrix } from "./matrix";
import { mix, smoothstep } from "./numbers";

/**
 * Turns a part of a picture around a point on its middle line. The turn grows
 * from nothing to its full size over a stretch, like skin over a joint.
 */
export interface Bend {
  /** Height of the point the picture turns around. */
  at: number;
  /** Height where the turn starts. */
  from: number;
  /** Height where the turn is complete. */
  to: number;
  /** The turn in radians. */
  angle: number;
  /** The turn at the right edge, when it differs from the left, as in a skirt over two legs. */
  right?: number;
}

/** How a picture changes shape before its joint places it. */
export interface Shape {
  /** The turns, in order. */
  bends: readonly Bend[];
  /** Shifts the middle across while the outline stays, which looks like a round body turning. */
  drift: number;
  /** Multiplies the width of the chest. */
  breath: number;
}

/** The part of the body that swells with each breath, measured from the hips. */
const CHEST = { from: -120, to: -240 };

/**
 * Changes the shape of a picture and puts it in its place.
 *
 * @param rest - Where the points rest: x, y, x, y, …
 * @param shape - The change.
 * @param place - Turns a point of the joint into a point of the hero.
 * @param out - Receives the points.
 */
export function shapePoints(
  rest: Float64Array,
  { bends, drift, breath }: Shape,
  { a, b, c, d, e, f }: Matrix,
  out: Float64Array,
): void {
  const left = rest[0] ?? 0;
  const right = rest[rest.length - 2] ?? 0;
  const middle = (left + right) / 2;
  const half = (right - left) / 2;
  for (let index = 0; index < rest.length; index += 2) {
    const restX = rest[index] ?? 0;
    const height = rest[index + 1] ?? 0;
    const side = (restX - middle) / half;
    let x = restX + drift * (1 - side * side);
    let y = height;
    if (breath !== 1) x *= mix(1, breath, smoothstep(CHEST.from, CHEST.to, height));
    for (const bend of bends) {
      const share = smoothstep(bend.from, bend.to, height);
      if (share === 0) continue;
      const full = bend.right === undefined ? bend.angle : mix(bend.angle, bend.right, (side + 1) / 2);
      const cos = Math.cos(full * share);
      const sin = Math.sin(full * share);
      const below = y - bend.at;
      y = x * sin + below * cos + bend.at;
      x = x * cos - below * sin;
    }
    out[index] = a * x + c * y + e;
    out[index + 1] = b * x + d * y + f;
  }
}
