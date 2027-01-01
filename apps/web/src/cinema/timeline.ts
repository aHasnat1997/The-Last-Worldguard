/** A moment of a scene, from 0 to 1, and the value at that moment. */
export type Stop = readonly [moment: number, value: number];

/**
 * Keeps a number between 0 and 1.
 *
 * @param value - The number.
 * @returns The nearest number in that range.
 */
export function clamp01(value: number): number {
  return Math.min(Math.max(value, 0), 1);
}

/**
 * Goes from one number to another.
 *
 * @param from - The value at 0.
 * @param to - The value at 1.
 * @param share - How far along.
 * @returns The value there.
 */
export function mix(from: number, to: number, share: number): number {
  return from + (to - from) * share;
}

/**
 * Rises from 0 to 1 between two moments, starting and ending softly.
 *
 * @param from - Where it starts to rise.
 * @param to - Where it has arrived.
 * @param moment - The moment to look at.
 * @returns A number from 0 to 1.
 */
export function rise(from: number, to: number, moment: number): number {
  const share = clamp01((moment - from) / (to - from));
  return share * share * (3 - 2 * share);
}

/**
 * Rises and falls again, such as a text that comes and goes.
 *
 * @param from - Where it starts.
 * @param to - Where it is gone again.
 * @param edge - How long coming and going take.
 * @param moment - The moment to look at.
 * @returns A number from 0 to 1.
 */
export function swell(from: number, to: number, edge: number, moment: number): number {
  return rise(from, from + edge, moment) * (1 - rise(to - edge, to, moment));
}

/**
 * Reads a value that moves softly through several stops. Before the first and
 * after the last it stays.
 *
 * @param stops - The stops, in order. There must be one at least.
 * @param moment - The moment to look at.
 * @returns The value there.
 */
export function track(stops: readonly Stop[], moment: number): number {
  let [before, value] = stops[0] ?? [0, 0];
  for (const [at, next] of stops) {
    if (moment < at) return mix(value, next, rise(before, at, moment));
    [before, value] = [at, next];
  }
  return value;
}

/**
 * Moves a value towards a goal at the same speed on fast and slow screens.
 *
 * @param value - Where it is.
 * @param goal - Where it should be.
 * @param speed - How eager it is. At 7, half of the way takes a tenth of a second.
 * @param seconds - The time since the last step.
 * @returns The new value.
 */
export function follow(value: number, goal: number, speed: number, seconds: number): number {
  return mix(goal, value, Math.exp(-speed * seconds));
}
