import type { HeroId } from "@/types/hero";
import type { ResourceAmounts } from "@/types/resource";

/** Something the people need. */
export interface Need {
  /** Identifies the need. */
  id: "food" | "health" | "city";
  /** The need's name. */
  name: string;
  /** How well it is met, from 0 to 100. */
  value: number;
  /** The current level, for needs that grow instead of running out. */
  level?: number;
  /** What the player can do about it, such as "Send food". */
  actionLabel: string;
  /** The price of doing it once. */
  cost: ResourceAmounts;
}

/** A building the player can improve. */
export interface Upgrade {
  /** Identifies the building. */
  id: "battleground" | "farm" | "hospital";
  /** The building's name. */
  name: string;
  /** Its current level. */
  level: number;
  /** The price of the next level. */
  cost: ResourceAmounts;
}

/** The player's planet. */
export interface Planet {
  /** The planet's name. */
  name: string;
  /** The avatar that protects it. */
  heroId: HeroId;
  /** The planet's level. */
  level: number;
  /** What the people need, most urgent first. */
  needs: readonly Need[];
  /** What can be upgraded. */
  upgrades: readonly Upgrade[];
}
