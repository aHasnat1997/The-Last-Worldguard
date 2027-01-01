import type { HeroId, Side } from "@/types/hero";
import type { ResourceAmounts } from "@/types/resource";

/** One side of a fight. */
export interface Contender {
  /** The name of the person who plays. Missing for the computer. */
  name?: string;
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

/** Two planets that are about to fight. */
export interface Challenge {
  /** The server's number of this battle. Missing in the demo, which has no server. */
  id?: number;
  /** Set when the opponent is a person who plays along on another device. */
  online?: {
    /** Tells fights apart. */
    id: number;
    /** Where the player stands. Both devices show the same picture. */
    side: Side;
  };
  /** The player's side. */
  player: Contender;
  /** The other planet. */
  opponent: Contender;
  /** The place of each round, starting with the opponent's. */
  grounds: readonly Battleground[];
}

/** How a fight ended for the player. */
export type Outcome = "won" | "lost";
