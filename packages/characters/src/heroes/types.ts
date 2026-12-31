import type { EffectColors } from "./colors";
import type orunEffects from "./orun/effects.json";
import type orunFrames from "./orun/frames.json";
import type sharedEffects from "./shared/effects.json";

/** The size of the small sheets, as a share of the big ones. `scripts/packing.py` has the same number. */
export const SMALL_SHEET = 0.7;

/** One drawing on a sheet, and how to put it in place. */
export interface Frame {
  /** Left edge on the sheet. */
  x: number;
  /** Upper edge on the sheet. */
  y: number;
  /** Width on the sheet. */
  width: number;
  /** Height on the sheet. */
  height: number;
  /** Multiplies the drawing, so that all drawings of a hero have one size. */
  scale: number;
  /** Where its left edge is, seen from between the feet. Effects are seen from their own middle. */
  left: number;
  /** Where its upper edge is, seen from the ground. Negative is up. */
  top: number;
}

/**
 * The name of a drawing of a hero. The import gives every hero the same names,
 * so one table of movements fits all of them.
 */
export type PoseName = keyof typeof orunFrames;

/** The name of an effect that every hero draws in their own way. */
export type OwnEffectName = keyof typeof orunEffects;

/** The name of an effect that all heroes share, in their own colors. */
export type SharedEffectName = keyof typeof sharedEffects;

/** A sheet and where its drawings are. */
export interface Atlas<Name extends string> {
  /** The address of the sheet. */
  url: string;
  /** Its drawings. */
  frames: Readonly<Record<Name, Frame>>;
}

/** A point of a drawing, seen from between the feet. `y` points up. */
export interface Spot {
  /** Distance forwards. */
  x: number;
  /** Height above the ground. */
  y: number;
}

/** A hero whose every movement is drawn by hand. */
export interface DrawnHero<Id extends string = string> {
  /** Identifies the hero. Saved games use it, so it never changes. */
  id: Id;
  /** Pictures for menus. */
  pictures: {
    /** The whole figure. */
    figure: string;
    /** The face. */
    portrait: string;
    /** What moves on the figure: red hangs loose like cloth, green floats, blue glows. */
    life: string;
  };
  /** The middle of the chest on the figure, as shares of the picture from its upper left corner. Breathing starts there. */
  chest: Readonly<{ x: number; y: number }>;
  /** Every drawing of the hero. They look to the right. */
  poses: Atlas<PoseName> & {
    /** The same sheet in {@link SMALL_SHEET} of its size, for phones. */
    small: string;
  };
  /** The effects only this hero has. */
  effects: Atlas<OwnEffectName>;
  /** Pixels of the arena for each pixel of a drawing at its own size. */
  size: number;
  /** Height when standing, in pixels of a drawing. */
  height: number;
  /** Where the striking hand is. The drawings listed by name differ from the usual place. */
  hand: Spot & {
    /** Drawings with the hand somewhere else. */
    at: Readonly<Partial<Record<PoseName, Spot>>>;
  };
  /** How the ring of a super move lies: flat around the feet, or upright behind the back like a halo. */
  ring: "floor" | "halo";
  /** Turns the drawn projectile so that it flies level, in radians. */
  projectileTilt: number;
  /** The colors that the shared effects take, from the edge to the middle. */
  colors: EffectColors;
}
