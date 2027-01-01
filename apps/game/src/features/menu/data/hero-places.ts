import type { HeroId } from "@/types/hero";

/**
 * Moves each picture sideways until the body is in the middle. Wings, capes and
 * weapons take a different share of every picture.
 */
export const HERO_PLACES: Readonly<Record<HeroId, string>> = {
  orun: "translate-x-[2%]",
  gorath: "-translate-x-[3%]",
  chhaya: "-translate-x-[6%]",
  kankal: "translate-x-0",
  raktima: "-translate-x-[9%]",
  himani: "-translate-x-[6%]",
  timir: "-translate-x-[5%]",
  aurelia: "-translate-x-[10%]",
  kallista: "-translate-x-[5%]",
  vesper: "translate-x-0",
};
