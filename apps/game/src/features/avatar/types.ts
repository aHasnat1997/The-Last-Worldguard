import type { HeroId, PowerId } from "@/types/hero";
import type { ResourceAmounts } from "@/types/resource";

/** A move the avatar can use in a fight. */
export interface Power {
  /** Identifies the power. */
  id: PowerId;
  /** The power's name. */
  name: string;
  /** What it does. */
  description: string;
  /** The buttons that trigger it. */
  input: string;
  /** Its current level. */
  level: number;
  /** The price of the next level. */
  cost: ResourceAmounts;
}

/** The player's avatar. */
export interface Avatar {
  /** Which hero it is. */
  heroId: HeroId;
  /** The avatar's level. */
  level: number;
  /** The kind of power it uses, such as "Fire". */
  element: string;
  /** Its current health. */
  health: number;
  /** Its health without wounds. */
  maxHealth: number;
  /** The price of healing all wounds. */
  healCost: ResourceAmounts;
  /** Its powers. */
  powers: readonly Power[];
}
