import type { ServerPlayer } from "@/lib/api/player";
import { HERO_SUMMARIES } from "@/lib/data/heroes";
import { changeServerPlayer, fetchServerPlayer } from "@/stores/server-player";
import type { HeroId, PowerId } from "@/types/hero";

import type { Avatar, Power } from "../types";

/** What each power does, the same for every hero. Only the names differ. */
const POWERS: Readonly<Record<PowerId, Pick<Power, "description" | "input">>> = {
  shot: { description: "Hits from far away", input: "D" },
  rising: { description: "Knocks jumping enemies out of the air", input: "Down + D" },
  rush: { description: "Closes the distance in one blow", input: "Forward + D" },
  super: { description: "The strongest one, needs full power", input: "E" },
};

/**
 * Describes the avatar of a player.
 *
 * @param player - The player as the server knows them.
 * @param heroId - The hero they fight with.
 * @returns Their avatar. The levels move along when they choose another hero.
 */
function readAvatar({ progress, avatar }: ServerPlayer, heroId: HeroId): Avatar {
  const names = HERO_SUMMARIES[heroId].powers;
  return {
    level: progress.level,
    powers: avatar.powers.map((power) => ({
      ...power,
      ...POWERS[power.id],
      name: names[power.id],
    })),
  };
}

/**
 * Loads the player's avatar.
 *
 * @param heroId - The hero the player fights with.
 * @returns The avatar.
 */
export async function fetchAvatar(heroId: HeroId): Promise<Avatar> {
  return readAvatar(await fetchServerPlayer(), heroId);
}

/**
 * Raises one power by a level. The server takes the price.
 *
 * @param heroId - The hero the player fights with.
 * @param id - The power.
 * @returns The avatar after the upgrade.
 */
export async function upgradePower(heroId: HeroId, id: PowerId): Promise<Avatar> {
  return readAvatar(await changeServerPlayer(`powers/${id}/upgrade`), heroId);
}
