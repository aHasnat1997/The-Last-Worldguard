/** Identifies a playable avatar. Saved games and addresses of pages use it, so it never changes. */
export type HeroId =
  | "orun"
  | "gorath"
  | "chhaya"
  | "kankal"
  | "raktima"
  | "himani"
  | "timir"
  | "aurelia"
  | "kallista"
  | "vesper";

/** The four powers every hero has, each under a name of their own. */
export type PowerId = "shot" | "rush" | "rising" | "super";

/** The name of a planet that has a guardian. */
export type PlanetName =
  | "Verdara"
  | "Agnis"
  | "Noctis"
  | "Kharun"
  | "Raktis"
  | "Himara"
  | "Umbra"
  | "Celestia"
  | "Vajra"
  | "Sanctum";

/** What the interface needs to name a hero. */
export interface HeroSummary {
  /** Identifies the hero. */
  id: HeroId;
  /** The hero's display name. */
  name: string;
  /** What the galaxy calls them, such as "Queen of the Unlit". */
  title: string;
  /** What is said when they win. */
  quote: string;
  /** The planet the hero protects. */
  planet: PlanetName;
  /** What the hero fights with, such as "Fire". */
  element: string;
  /** The names of the hero's powers. */
  powers: Readonly<Record<PowerId, string>>;
}

/** One labeled fact about a hero. */
export interface HeroTrait {
  /** What the fact is about, such as "Power". */
  label: string;
  /** The fact itself. */
  value: string;
}

/** A close-up of part of a hero's picture. */
export interface HeroDetail {
  /** What the close-up shows. */
  caption: string;
  /** Which part of the picture to show, in percent of the frame's size. */
  crop: {
    /** Where the picture's left edge sits. */
    left: number;
    /** Where the picture's top edge sits. */
    top: number;
    /** How wide the whole picture is. */
    width: number;
  };
}

/** What there is to see and know about a hero, in short. */
export interface HeroProfile {
  /** Identifies the hero. */
  id: HeroId;
  /** Who the hero is, in a sentence or two. */
  story: string;
  /** Facts in the order they are shown. */
  traits: readonly HeroTrait[];
  /** The colors of the hero's design, as CSS colors. */
  palette: readonly string[];
  /** Close-ups of the most recognizable parts. */
  details: readonly HeroDetail[];
}

/** One part of the long story of a hero. */
export interface HistoryChapter {
  /** Its heading. */
  title: string;
  /** What happened. */
  text: string;
}
