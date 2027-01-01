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
    /** Its current health. */
    health: number;
    /** Its health without wounds. */
    maxHealth: number;
    /** The price of healing all wounds. */
    healCost: ResourceAmounts;
    /** Its powers. */
    powers: readonly ServerUpgrade<PowerId>[];
  };
  /** Their planet. */
  planet: {
    /** What the people need. */
    needs: readonly {
      /** Identifies the need. */
      id: "food" | "health" | "city";
      /** How well it is met, from 0 to 100. */
      value: number;
      /** The level, for needs that grow. */
      level?: number;
      /** The price of improving it once. */
      cost: ResourceAmounts;
    }[];
    /** What can be upgraded. */
    buildings: readonly ServerUpgrade<"battleground" | "farm" | "hospital">[];
  };
}

/**
 * Puts the numbers of the server over entries that already have names and texts.
 *
 * @param entries - The entries of the game.
 * @param updates - The numbers of the server.
 * @returns The entries in the same order, each with the numbers of the same id.
 */
export function overlay<T extends { id: string }>(
  entries: readonly T[],
  updates: readonly (Partial<T> & Pick<T, "id">)[],
): readonly T[] {
  return entries.map((entry) => ({ ...entry, ...updates.find(({ id }) => id === entry.id) }));
}
