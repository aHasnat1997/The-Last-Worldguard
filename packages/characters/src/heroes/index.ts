import { aurelia } from "./aurelia";
import { chhaya } from "./chhaya";
import { gorath } from "./gorath";
import { himani } from "./himani";
import { kallista } from "./kallista";
import { kankal } from "./kankal";
import { orun } from "./orun";
import { raktima } from "./raktima";
import sharedSheet from "./shared/assets/effects.webp";
import sharedFrames from "./shared/effects.json";
import { timir } from "./timir";
import type { Atlas, DrawnHero, SharedEffectName } from "./types";
import { vesper } from "./vesper";

/** Every hero, drawn by hand. A new one needs an import and one line here. */
export const DRAWN_HEROES = {
  orun,
  gorath,
  chhaya,
  kankal,
  raktima,
  himani,
  timir,
  aurelia,
  kallista,
  vesper,
} as const satisfies {
  readonly [Id in string]: DrawnHero<Id>;
};

/** The effects all of them share. They are drawn in the colors of fire. */
export const SHARED_EFFECTS: Atlas<SharedEffectName> = { url: sharedSheet, frames: sharedFrames };
