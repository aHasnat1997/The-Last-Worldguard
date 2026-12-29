import type { HeroId } from "@/types/hero";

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

/** Everything the hero page says about a hero. */
export interface Hero {
  /** Identifies the hero. */
  id: HeroId;
  /** Who signed the picture. Missing when it carries no signature. */
  artist?: string;
  /** A short epithet. */
  tagline: string;
  /** Who the hero is, in a sentence or two. */
  story: string;
  /** Facts in the order they are shown. */
  traits: readonly HeroTrait[];
  /** The colors of the hero's design, as CSS colors. */
  palette: readonly string[];
  /** Close-ups of the most recognizable parts. */
  details: readonly HeroDetail[];
}
