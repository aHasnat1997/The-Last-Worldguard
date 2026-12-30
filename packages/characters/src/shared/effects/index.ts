import type { EffectDefinition } from "../../types";
import blockSparks from "./block_sparks.webp";
import chargeAura from "./charge_aura.webp";
import dust from "./dust.webp";
import groundBurst from "./ground_burst.webp";
import impactHeavy from "./impact_heavy.webp";
import impactSmall from "./impact_small.webp";
import meteorProjectile from "./meteor_projectile.webp";
import punchBurst from "./punch_burst.webp";

/** The effect sheets that all characters share. */
export const EFFECTS = {
  punch_burst: {
    url: punchBurst,
    frameWidth: 342,
    frameHeight: 342,
    frameCount: 5,
    fps: 24,
    loop: false,
    isColored: true,
    originX: 220,
    originY: 171,
  },
  impact_small: {
    url: impactSmall,
    frameWidth: 256,
    frameHeight: 256,
    frameCount: 5,
    fps: 24,
    loop: false,
    isColored: true,
    originX: 128,
    originY: 128,
  },
  impact_heavy: {
    url: impactHeavy,
    frameWidth: 428,
    frameHeight: 428,
    frameCount: 6,
    fps: 20,
    loop: false,
    isColored: true,
    originX: 213,
    originY: 213,
  },
  block_sparks: {
    url: blockSparks,
    frameWidth: 256,
    frameHeight: 256,
    frameCount: 4,
    fps: 24,
    loop: false,
    isColored: false,
    originX: 128,
    originY: 128,
  },
  charge_aura: {
    url: chargeAura,
    frameWidth: 256,
    frameHeight: 256,
    frameCount: 8,
    fps: 16,
    loop: true,
    isColored: true,
    originX: 128,
    originY: 128,
  },
  meteor_projectile: {
    url: meteorProjectile,
    frameWidth: 342,
    frameHeight: 342,
    frameCount: 8,
    fps: 18,
    loop: true,
    isColored: true,
    originX: 240,
    originY: 171,
  },
  ground_burst: {
    url: groundBurst,
    frameWidth: 512,
    frameHeight: 512,
    frameCount: 9,
    fps: 18,
    loop: false,
    isColored: true,
    originX: 256,
    originY: 427,
  },
  dust: {
    url: dust,
    frameWidth: 342,
    frameHeight: 342,
    frameCount: 8,
    fps: 16,
    loop: false,
    isColored: false,
    originX: 171,
    originY: 293,
  },
} as const satisfies Record<string, EffectDefinition>;

/** Identifies one of the {@link EFFECTS}. */
export type EffectId = keyof typeof EFFECTS;

/** Height of the fighter the effects were drawn for. Larger characters get larger effects. */
export const EFFECT_HEIGHT = 339;
