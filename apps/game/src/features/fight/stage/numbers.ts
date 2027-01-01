/**
 * Keeps a number between two limits.
 *
 * @param value - The number.
 * @param low - The lower limit.
 * @param high - The upper limit.
 * @returns The number, or the limit it passed.
 */
export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

/**
 * Finds a number between two others.
 *
 * @param from - The number at share 0.
 * @param to - The number at share 1.
 * @param share - How far along.
 * @returns The number in between.
 */
export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

/**
 * Rises from 0 to 1 between two edges, slowly at both ends.
 *
 * @param from - Where it is still 0. May be the larger of the two edges.
 * @param to - Where it reaches 1.
 * @param value - The position.
 * @returns A share from 0 to 1.
 */
export function smoothstep(from: number, to: number, value: number): number {
  const share = clamp((value - from) / (to - from), 0, 1);
  return share * share * (3 - 2 * share);
}
