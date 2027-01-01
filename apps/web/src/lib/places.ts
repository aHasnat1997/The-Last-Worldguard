import type { HeroId, PlanetName } from "@The-Last-Worldguard/characters/lore";

import type { AirName } from "./scene-data";

/** What floats in the air of each planet, as in the fights of the game. */
export const PLANET_AIR: Readonly<Record<PlanetName, AirName>> = {
  Verdara: "fireflies",
  Agnis: "embers",
  Noctis: "moondust",
  Kharun: "sand",
  Raktis: "bloodglass",
  Himara: "snow",
  Umbra: "void",
  Celestia: "feathers",
  Vajra: "storm",
  Sanctum: "incense",
};

/** The light of each hero's power, from the design of the characters. */
export const HERO_LIGHT: Readonly<Record<HeroId, string>> = {
  orun: "#ffd76a",
  gorath: "#ff4d1c",
  chhaya: "#b18cff",
  kankal: "#ff7a1c",
  raktima: "#ff3355",
  himani: "#7fe7ff",
  timir: "#8a5cff",
  aurelia: "#ffe9a8",
  kallista: "#ffe14d",
  vesper: "#fff0b8",
};
