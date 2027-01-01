import { send } from "@/lib/api/client";
import type { ServerPlayer } from "@/lib/api/player";
import { fetchServerPlayer, type ServerBattle } from "@/stores/server-player";

/** What the player has achieved. */
export interface Profile extends Pick<ServerPlayer, "progress" | "record"> {
  /** The latest battles that are decided, newest first. */
  battles: readonly ServerBattle[];
}

/**
 * Loads the player's progress and past battles.
 *
 * @returns The profile.
 */
export async function fetchProfile(): Promise<Profile> {
  const [{ progress, record }, battles] = await Promise.all([
    fetchServerPlayer(),
    send<readonly ServerBattle[]>("GET", "/api/battles"),
  ]);
  return { progress, record, battles: battles.filter(({ status }) => status !== "open") };
}
