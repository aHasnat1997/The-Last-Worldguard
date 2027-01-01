import { send } from "@/lib/api";
import type { AuditEntry, Battle, Page, PlayerRow, Resources } from "@/lib/types";

/** Something with a level. */
interface Levelled {
  /** Identifies it. */
  id: string;
  /** Its level. */
  level: number;
}

/** Everything about one player. */
export interface PlayerDetail {
  /** The account and the most important numbers. */
  account: PlayerRow;
  /** The player as the game shows them. */
  player: {
    /** What they picked. Null follows the hero. */
    choices: {
      /** The name of their planet. */
      planetName: string | null;
      /** The planet whose battleground they use. */
      ground: string | null;
    };
    /** How far they are to the next level. */
    progress: {
      /** What they have. */
      experience: number;
      /** What they need. */
      goal: number;
    };
    /** Their powers. */
    avatar: {
      /** Each with its level. */
      powers: readonly Levelled[];
    };
    /** Their planet. */
    planet: {
      /** From 0 to 100. */
      needs: readonly {
        /** Identifies the need. */
        id: string;
        /** How well it is met. */
        value: number;
        /** Whether the player cannot fight because of it. */
        isLow: boolean;
      }[];
      /** Each with its level. */
      buildings: readonly Levelled[];
    };
  };
  /** Whether the people have enough food and health for a match. */
  canFight: boolean;
  /** The latest battles. */
  battles: readonly Battle[];
  /** What admins did with this player. */
  audit: readonly AuditEntry[];
  /** Browsers in which they are signed in. */
  devices: number;
  /** Days on which they were there. */
  activeDays: number;
}

/**
 * Loads one page of the players.
 *
 * @param query - The filters, as in the address.
 * @returns The players.
 */
export const fetchPlayers = (query: string): Promise<Page<PlayerRow>> => send("GET", `/players?${query}`);

/**
 * Loads everything about a player.
 *
 * @param id - The account.
 * @returns The player.
 */
export const fetchPlayer = (id: string): Promise<PlayerDetail> =>
  send("GET", `/players/${encodeURIComponent(id)}`);

/**
 * Gives a player something. They see it at once.
 *
 * @param id - The account.
 * @param gift - What to add to what they own.
 * @param reason - Why, for the audit log.
 * @returns Settles when it is done.
 */
export const giveResources = (id: number, gift: Resources, reason: string): Promise<void> =>
  send("POST", `/players/${String(id)}/resources`, { ...gift, reason });

/**
 * Keeps a player from playing, at once.
 *
 * @param id - The account.
 * @param reason - Why. The player reads it.
 * @returns Settles when it is done.
 */
export const blockPlayer = (id: number, reason: string): Promise<void> =>
  send("POST", `/players/${String(id)}/block`, { reason });

/**
 * Lets a blocked player play again.
 *
 * @param id - The account.
 * @returns Settles when it is done.
 */
export const unblockPlayer = (id: number): Promise<void> => send("POST", `/players/${String(id)}/unblock`);
