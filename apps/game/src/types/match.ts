import type { HeroId } from "@/types/hero";
import type { ResourceAmounts } from "@/types/resource";

/** One side of a fight. */
export interface Contender {
  /** The avatar who fights. */
  heroId: HeroId;
  /** The avatar's level. */
  level: number;
  /** What the planet puts in. */
  stake: ResourceAmounts;
}

/** Another planet's request to fight. */
export interface Challenge {
  /** The player's side. */
  player: Contender;
  /** The planet that sent the challenge. */
  opponent: Contender;
  /** The planet each round is fought on, starting with the challenger's. */
  grounds: readonly string[];
}

/** How a fight ended for the player. */
export type Outcome = "won" | "lost";
