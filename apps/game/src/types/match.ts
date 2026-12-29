import type { HeroId } from "@/types/hero";
import type { ResourceAmounts } from "@/types/resource";

/** One side of a fight. */
export interface Contender {
  /** The avatar who fights. */
  heroId: HeroId;
  /** The name of the planet they fight for. The player can change theirs. */
  planet: string;
  /** The avatar's level. */
  level: number;
  /** What the planet puts in. */
  stake: ResourceAmounts;
}

/** Where a round is fought. */
export interface Battleground {
  /** The name of the planet it is on. */
  planet: string;
  /** The planet whose pictures it shows. Differs once the player picks another look. */
  scenery: string;
}

/** Another planet's request to fight. */
export interface Challenge {
  /** The player's side. */
  player: Contender;
  /** The planet that sent the challenge. */
  opponent: Contender;
  /** The place of each round, starting with the challenger's. */
  grounds: readonly Battleground[];
}

/** How a fight ended for the player. */
export type Outcome = "won" | "lost";
