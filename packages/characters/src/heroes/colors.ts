/** The colors of an effect, from its edge to its middle. */
export type EffectColors = readonly [edge: number, main: number, core: number];

/** The colors the shared effects are drawn in. The game replaces them with those of each hero. */
export const FIRE: EffectColors = [0x8f1f14, 0xff7a1c, 0xfff0b8];
