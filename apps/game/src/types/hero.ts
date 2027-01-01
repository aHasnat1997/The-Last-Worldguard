/** Identifies a playable avatar. Also used in the `/heroes/:heroId` route. */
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

/** Which half of the screen a fighter occupies. Player 1 is on the left. */
export type Side = "left" | "right";

/** The four powers every hero has, each under a name of their own. */
export type PowerId = "shot" | "rush" | "rising" | "super";
