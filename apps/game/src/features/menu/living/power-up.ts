/** Seconds in which the hero gathers power in the shadow. Then it bursts out. */
export const GATHER_SECONDS = 0.8;

/** How dark the hero still is at the moment of the burst, from 0 to 1. */
const LAST_SHADE = 0.8;
/** The body springs up after the burst: how fast it calms down, and how fast it swings. */
const SPRING = { calm: 4.5, swing: 8 } as const;
/** Seconds until something has mostly appeared or faded. */
const TIMES = { shade: 0.06, onset: 0.04, light: 0.3, push: 0.4, blaze: 0.6 } as const;

/** What the action adds to the standing figure. At rest everything is 0. */
export interface Power {
  /** The knees bend. Below 0 the body stretches. */
  crouch: number;
  /** The body leans backwards. Below 0 it leans to the enemy. */
  lean: number;
  /** The blast presses cloth back and floating pieces away. */
  push: number;
  /** Gems and runes burn. */
  blaze: number;
  /** The body is in the shadow. */
  shade: number;
  /** The whole body is lit by the blast. */
  light: number;
}

/** A hero without an action. */
export const NO_POWER: Power = { crouch: 0, lean: 0, push: 0, blaze: 0, shade: 0, light: 0 };

const fade = (seconds: number, time: number) => Math.exp(-seconds / time);
const smooth = (part: number) => part * part * (3 - 2 * part);

/**
 * The action at one moment. It fades by itself into standing, so nothing jumps
 * when the hero starts to breathe.
 *
 * @param seconds - Time since the start of the action.
 * @returns How strong each part is.
 */
export function powerAt(seconds: number): Power {
  if (seconds < GATHER_SECONDS) {
    const gathered = smooth(seconds / GATHER_SECONDS);
    return {
      ...NO_POWER,
      crouch: gathered,
      lean: gathered,
      blaze: gathered,
      shade: 1 - (1 - LAST_SHADE) * gathered,
    };
  }
  const since = seconds - GATHER_SECONDS;
  const spring = Math.exp(-since * SPRING.calm) * Math.cos(since * SPRING.swing);
  const onset = 1 - fade(since, TIMES.onset);
  return {
    crouch: spring,
    lean: spring,
    push: onset * fade(since, TIMES.push),
    blaze: fade(since, TIMES.blaze),
    shade: LAST_SHADE * fade(since, TIMES.shade),
    light: onset * fade(since, TIMES.light),
  };
}
