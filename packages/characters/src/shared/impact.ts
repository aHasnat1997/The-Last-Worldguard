import type { EffectId } from "./effects";

/** How a kind of hit feels. */
export interface ImpactFeel {
  /** Seconds in which both fighters hold still. Only the picture stops, never the rules. */
  hitStop: number;
  /** Whole range of the shaking, in pixels on a stage that is 640 pixels high. */
  shake: number;
  /** The effect on the victim, and its size. */
  effect: EffectId;
  /** Size of the effect. */
  scale: number;
}

const LIGHT = { effect: "impact_small", scale: 1.05 } as const;
const HEAVY = { effect: "impact_heavy", scale: 1.1 } as const;

/** Every kind of hit. */
export const IMPACTS = {
  light: { hitStop: 0.06, shake: 5, ...LIGHT },
  lightKick: { hitStop: 0.08, shake: 7, ...LIGHT },
  cross: { hitStop: 0.08, shake: 7, ...HEAVY },
  kick: { hitStop: 0.11, shake: 10, ...HEAVY },
  uppercut: { hitStop: 0.13, shake: 12, ...HEAVY },
  slam: { hitStop: 0.14, shake: 13, ...HEAVY },
  special: { hitStop: 0.1, shake: 9, ...HEAVY },
  ultimate: { hitStop: 0.2, shake: 26, ...HEAVY },
  /** A blow that was guarded. */
  blocked: { hitStop: 0.05, shake: 0, effect: "block_sparks", scale: 1.1 },
} as const satisfies Record<string, ImpactFeel>;

/** Identifies one of the {@link IMPACTS}. */
export type ImpactKind = keyof typeof IMPACTS;

/** Hits show at this share of the victim's height. */
export const IMPACT_HEIGHT = 0.46;
/** Guarded blows show in front of the raised arms, as shares of the height. */
export const GUARD_PLACE = { ahead: 0.2, standing: 0.68, crouching: 0.48 } as const;
