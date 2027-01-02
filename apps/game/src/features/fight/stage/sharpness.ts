/** Pixels per point to choose from, from the sharpest to the coarsest. Coarser than the last looks blurry. */
const LEVELS: readonly number[] = [2, 1.5, 1.25, 1, 0.8];
/** Judges this many pictures together. */
const SAMPLE = 90;
/** The share of them that counts. The slowest are single hiccups, which have other reasons. */
const COUNTED = 0.9;
/** A device that needs more milliseconds than this for a picture does not keep up with 60 a second. */
const SLOW = 18;
/** Longer gaps come from another tab or from loading, not from drawing. */
const GAP = 250;
/** Fewer pixels must make pictures at least this much faster, or something else is slow. */
const WORTH = 0.95;

/**
 * Finds the usual time of a picture. It is an average, because a screen shows a
 * late picture a whole beat later: one late picture in four is clearly not
 * fluent, but the middle of all times would not show it.
 *
 * @param times - Milliseconds of each picture.
 * @returns Milliseconds.
 */
function getUsualTime(times: readonly number[]): number {
  const counted = times.toSorted((a, b) => a - b).slice(0, Math.ceil(times.length * COUNTED));
  return counted.reduce((sum, time) => sum + time, 0) / counted.length;
}

/** Finds how sharp a device can draw a fight without getting slow. */
export interface Sharpness {
  /** Pixels per point to draw with now. */
  get: () => number;
  /**
   * Looks at the time that one picture took.
   *
   * @param milliseconds - Time since the picture before.
   * @returns Whether {@link Sharpness.get} has changed.
   */
  watch: (milliseconds: number) => boolean;
}

/**
 * Starts with the sharpest picture and takes fewer pixels while the device is
 * too slow. A fluent fight matters more than fine edges. When fewer pixels do
 * not help, for example on a screen that only shows 30 pictures a second, it
 * goes back and stays there.
 *
 * @param screen - Pixels per point of the screen. More than that is never useful.
 * @returns The sharpness. Keep it for the next fight on the same device.
 */
export function createSharpness(screen: number): Sharpness {
  const levels = [...new Set(LEVELS.map((level) => Math.min(level, screen)))];
  let index = 0;
  let times: number[] = [];
  let before: number | null = null;
  let isSettled = false;

  return {
    get: () => levels[index] ?? 1,
    watch: (milliseconds) => {
      if (isSettled || milliseconds > GAP) return false;
      times.push(milliseconds);
      if (times.length < SAMPLE) return false;
      const usual = getUsualTime(times);
      times = [];

      const hasHelped = before === null || usual <= SLOW || usual < before * WORTH;
      before = null;
      if (!hasHelped) {
        isSettled = true;
        index -= 1;
        return true;
      }
      if (usual <= SLOW || index === levels.length - 1) return false;
      before = usual;
      index += 1;
      return true;
    },
  };
}
