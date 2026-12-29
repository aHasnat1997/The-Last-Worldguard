import type { HeroId } from "@/types/hero";

import type { HeroStats } from "./types";

/** Which set of powers a hero fights with. Names and colors still differ per hero. */
export type FightStyle = "fire" | "ice" | "storm";

/** How a hero fights. */
export interface HeroKit {
  /** The set of powers. */
  style: FightStyle;
  /** Whether the hero hovers instead of walking. They strike with the weapon instead of kicking. */
  glides: boolean;
  /** What the hero's body can do. */
  stats: HeroStats;
}

/** How each hero fights. */
export const HERO_KITS: Readonly<Record<HeroId, HeroKit>> = {
  ronjoy: {
    style: "fire",
    glides: false,
    stats: { walk: 4.6, retreat: 3.6, dash: 15, jump: 19.5, strength: 1.1, reach: 1.08, tempo: 1.05 },
  },
  himani: {
    style: "ice",
    glides: true,
    stats: { walk: 4.6, retreat: 3.8, dash: 14.5, jump: 19.5, strength: 1, reach: 1.15, tempo: 1 },
  },
  bijoya: {
    style: "storm",
    glides: false,
    stats: { walk: 6, retreat: 5, dash: 18, jump: 21, strength: 0.88, reach: 1, tempo: 0.88 },
  },
  kankal: {
    style: "ice",
    glides: false,
    stats: { walk: 4.2, retreat: 3.3, dash: 14, jump: 19, strength: 1.18, reach: 1.1, tempo: 1.1 },
  },
  surjo: {
    style: "storm",
    glides: false,
    stats: { walk: 4.9, retreat: 4, dash: 15.5, jump: 20, strength: 0.96, reach: 1.12, tempo: 1 },
  },
  dipti: {
    style: "storm",
    glides: false,
    stats: { walk: 4.9, retreat: 4.1, dash: 16, jump: 20.5, strength: 0.97, reach: 1.08, tempo: 0.99 },
  },
  raktima: {
    style: "fire",
    glides: false,
    stats: { walk: 5.2, retreat: 4.2, dash: 16.5, jump: 20.5, strength: 0.94, reach: 1.15, tempo: 0.98 },
  },
  timir: {
    style: "fire",
    glides: false,
    stats: { walk: 5, retreat: 3.9, dash: 16.5, jump: 20.5, strength: 1.05, reach: 1, tempo: 1 },
  },
  chhaya: {
    style: "ice",
    glides: true,
    stats: { walk: 5.6, retreat: 4.8, dash: 17.5, jump: 21, strength: 0.88, reach: 1.1, tempo: 0.93 },
  },
  jyoti: {
    style: "storm",
    glides: true,
    stats: { walk: 4.7, retreat: 4, dash: 15.5, jump: 21, strength: 1, reach: 1.15, tempo: 1.05 },
  },
};
