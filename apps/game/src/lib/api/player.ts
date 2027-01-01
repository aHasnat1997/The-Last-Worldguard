import type { PowerId } from "@/types/hero";
import type { Progress } from "@/types/progress";
import type { ResourceAmounts, ResourceBalance } from "@/types/resource";

/** Something with a level, and the price of the next one. */
export interface ServerUpgrade<Id extends string> {
  /** Identifies it. */
  id: Id;
  /** Its current level. */
  level: number;
  /** The price of the next level. */
  cost: ResourceAmounts;
}

/** Something the people of a planet need. */
export type NeedId = "food" | "health" | "city";

/** A building of a planet. */
export type BuildingId = "battleground" | "farm" | "hospital";

/** How well a need is met. */
export interface ServerNeed {
  /** Identifies the need. */
  id: NeedId;
  /** How well it is met, from 0 to 100. */
  value: number;
  /** The level, for needs that grow instead of running out. */
  level?: number;
  /** The price of improving it once. */
  cost: ResourceAmounts;
  /** Whether the player cannot fight because of it. */
  isLow: boolean;
}

/** Everything the server knows about the player. Every change answers with it. */
export interface ServerPlayer {
  /** What they picked in the settings. Not checked: an older version may have saved it. */
  choices: unknown;
  /** What they own. */
  balance: ResourceBalance;
  /** How far they have come. */
  progress: Progress;
  /** Their battles so far. */
  record: {
    /** How many they won. */
    wins: number;
    /** How many they lost. */
    losses: number;
  };
  /** Their avatar. */
  avatar: {
    /** Its powers. */
    powers: readonly ServerUpgrade<PowerId>[];
  };
  /** Their planet. */
  planet: {
    /** What the people need. */
    needs: readonly ServerNeed[];
    /** What can be upgraded. */
    buildings: readonly ServerUpgrade<BuildingId>[];
  };
}
