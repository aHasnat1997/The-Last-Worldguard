/** A 2D transform: `x' = a*x + c*y + e` and `y' = b*x + d*y + f`. */
export interface Matrix {
  /** How far x moves x. */
  a: number;
  /** How far x moves y. */
  b: number;
  /** How far y moves x. */
  c: number;
  /** How far y moves y. */
  d: number;
  /** Shift along x. */
  e: number;
  /** Shift along y. */
  f: number;
}

/** A position. */
export interface Point {
  /** Position across. */
  x: number;
  /** Position down. */
  y: number;
}

/** Changes nothing. */
export const IDENTITY: Matrix = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };

const DEGREE = Math.PI / 180;

/**
 * Converts degrees to radians.
 *
 * @param degrees - The angle in degrees.
 * @returns The angle in radians.
 */
export function toRadians(degrees: number): number {
  return degrees * DEGREE;
}

/**
 * Combines two transforms.
 *
 * @param m - The outer transform.
 * @param n - The inner transform, applied first.
 * @returns The combined transform.
 */
export function multiply(m: Matrix, n: Matrix): Matrix {
  return {
    a: m.a * n.a + m.c * n.b,
    b: m.b * n.a + m.d * n.b,
    c: m.a * n.c + m.c * n.d,
    d: m.b * n.c + m.d * n.d,
    e: m.a * n.e + m.c * n.f + m.e,
    f: m.b * n.e + m.d * n.f + m.f,
  };
}

/**
 * Creates a transform that scales, then turns, then moves.
 *
 * @param x - Shift along x.
 * @param y - Shift along y.
 * @param angle - Turn in radians.
 * @param scaleX - Scale along x. Negative mirrors.
 * @param scaleY - Scale along y.
 * @returns The transform.
 */
export function transform(x: number, y: number, angle = 0, scaleX = 1, scaleY = 1): Matrix {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return { a: cos * scaleX, b: sin * scaleX, c: -sin * scaleY, d: cos * scaleY, e: x, f: y };
}

/**
 * Moves a point through a transform.
 *
 * @param m - The transform.
 * @param point - The point.
 * @returns Where the point ends up.
 */
export function apply(m: Matrix, { x, y }: Point): Point {
  return { x: m.a * x + m.c * y + m.e, y: m.b * x + m.d * y + m.f };
}

/**
 * Finds the turn that makes a part point a given way, whatever its parents do.
 *
 * @param parent - The transform of the parent.
 * @param direction - Where the part should point.
 * @returns The part's own turn in radians. A part points down at zero.
 */
export function aim(parent: Matrix, direction: Point): number {
  const determinant = parent.a * parent.d - parent.b * parent.c;
  const x = (parent.d * direction.x - parent.c * direction.y) / determinant;
  const y = (parent.a * direction.y - parent.b * direction.x) / determinant;
  return Math.atan2(-x, y);
}

/**
 * Finds how far a matrix turns.
 *
 * @param matrix - The matrix.
 * @returns The angle in radians.
 */
export function getTurn({ a, b }: Matrix): number {
  return Math.atan2(b, a);
}

/**
 * Finds the turn between two matrices, the short way around.
 *
 * @param from - The first.
 * @param to - The second.
 * @returns The angle in radians.
 */
export function getTurnBetween(from: Matrix, to: Matrix): number {
  const turn = getTurn(to) - getTurn(from);
  return Math.atan2(Math.sin(turn), Math.cos(turn));
}
