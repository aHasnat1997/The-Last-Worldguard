import type { BuildingId, NeedId, ServerNeed, ServerUpgrade } from "@/lib/api/player";

/** Something the people need, with the numbers of the server. */
export interface Need extends ServerNeed {
  /** The need's name. */
  name: string;
  /** What the player can do about it, such as "Send food". */
  actionLabel: string;
}

/** A building the player can improve. */
export interface Upgrade extends ServerUpgrade<BuildingId> {
  /** The building's name. */
  name: string;
}

/** What the player can spend resources on. */
export type ImprovementId = NeedId | BuildingId;

/** The player's planet. */
export interface Planet {
  /** The planet's level. */
  level: number;
  /** What the people need. */
  needs: readonly Need[];
  /** What can be upgraded. */
  upgrades: readonly Upgrade[];
}
