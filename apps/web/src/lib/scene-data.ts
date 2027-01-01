import type { HeroId } from "@The-Last-Worldguard/characters/lore";

/** The pictures of a hero that the 3D stage needs, as addresses. */
export interface HeroArt {
  /** Identifies the hero. */
  id: HeroId;
  /** The name as it stands in huge letters behind them. */
  name: string;
  /** The whole figure. */
  figure: string;
  /** The same figure in half the size, for phones and for crowds. */
  small: string;
  /** The light of their power, as a CSS color. */
  glow: string;
}

/** One drawing on a sheet, as in the characters package. */
export interface DrawingFrame {
  /** Left edge on the sheet. */
  x: number;
  /** Upper edge on the sheet. */
  y: number;
  /** Width on the sheet. */
  width: number;
  /** Height on the sheet. */
  height: number;
  /** Multiplies the drawing. */
  scale: number;
  /** Its left edge, seen from between the feet. */
  left: number;
  /** Its upper edge, seen from the ground. Negative is up. */
  top: number;
}

/** A sheet of drawings and where each one is. */
export interface DrawingSheet<Name extends string> {
  /** Its width. */
  width: number;
  /** Its height. */
  height: number;
  /** The drawings. */
  frames: Readonly<Record<Name, DrawingFrame>>;
}

/** One drawing of the winning action. They are played in the order of their numbers. */
export type WinPose = `win_${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7}`;

/** The winning action of a hero. */
export interface WinArt {
  /** The name as it stands in huge letters behind them. */
  name: string;
  /** The light of their power, as a CSS color. */
  glow: string;
  /** The address of the drawings. */
  picture: string;
  /** The same drawings for phones. */
  small: string;
  /** Where each drawing is. */
  sheet: DrawingSheet<WinPose>;
}

/** A place on the stage. 0 is the middle of the window, and further away is less than 0. */
interface Spot {
  /** To the right. */
  x: number;
  /** Up. */
  y: number;
  /** Towards the reader. */
  z: number;
}

/** Where everything stands while a hero is shown, and where it has moved at the end. */
export interface HeroStaging {
  /** The hero. Their feet are always on the ground. */
  hero: { from: Omit<Spot, "y">; to: Omit<Spot, "y">; size: number; isMirrored: boolean };
  /** The huge name behind them. `turn` is an angle, and after `until` it is nearly gone. */
  name: { from: Omit<Spot, "z">; to: Omit<Spot, "z">; z: number; size: number; turn: number; until: number };
  /** The camera. It always looks straight ahead, and it has arrived at the moment `until`. */
  camera: { from: Spot; to: Spot; until: number };
  /** When the winning action is played, as shares of the chapter. */
  acting: { from: number; to: number };
  /** Whether phones have the text above the hero and not below. */
  isTextAbove: boolean;
}

/** What floats in the air of a place. */
export type AirName =
  | "fireflies"
  | "embers"
  | "moondust"
  | "sand"
  | "bloodglass"
  | "snow"
  | "void"
  | "feathers"
  | "storm"
  | "incense";

/** A painted place. */
export interface PlaceArt {
  /** The address of the painting. */
  picture: string;
  /** The same painting for phones. */
  small: string;
  /** What floats in its air. */
  air: AirName;
}

/** A planet that can turn. */
export interface GlobeArt {
  /** The address of the map of its surface. */
  map: string;
  /** The light of its air, as a CSS color. */
  glow: string;
}

/** A sheet of drawings for the fight. */
export interface SheetArt {
  /** The address of the sheet. */
  sheet: string;
  /** Which hero is on it. */
  id: "himani" | "kankal";
  /** The light of their power, as a CSS color. */
  glow: string;
}

/** A point of a figure, as shares of its picture from the upper left corner. */
export interface FigurePoint {
  /** From the left. */
  x: number;
  /** From above. */
  y: number;
}

/**
 * What the stage shows behind one part of a page. The page writes it into the
 * attribute `data-scene`, so pages decide and the stage only draws.
 */
export type SceneData =
  | { kind: "opening"; logo: { picture: string; small: string }; globes: readonly GlobeArt[] }
  | { kind: "galaxy"; globes: readonly GlobeArt[]; isFading: boolean }
  | { kind: "birth"; globe: GlobeArt; hero: HeroArt | null }
  | { kind: "fight"; place: PlaceArt; left: SheetArt; right: SheetArt }
  | { kind: "hero"; hero: WinArt; place: PlaceArt; staging: HeroStaging }
  | { kind: "portrait"; hero: HeroArt; place: PlaceArt; closeUps: readonly FigurePoint[] }
  | { kind: "dawn"; globe: GlobeArt; heroes: readonly HeroArt[] };
