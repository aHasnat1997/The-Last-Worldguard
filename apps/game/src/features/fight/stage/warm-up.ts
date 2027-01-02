import { SHARED_EFFECTS } from "@The-Last-Worldguard/characters";

import { prepareEffects } from "@/lib/audio/effects";
import { onMixerReady } from "@/lib/audio/mixer";
import { EFFECT_NAMES } from "@/lib/audio/sound-files";
import { getGround, LAST_GROUND } from "@/lib/data/grounds";
import { download } from "@/lib/download";
import type { HeroId } from "@/types/hero";

import { getSheets } from "../frames/frame-loader";

const asked = new Set<string>();

/**
 * Loads files into the memory of the browser, one after the other, so that
 * they never take the connection from what the player sees now.
 *
 * @param sources - Their addresses.
 */
async function keep(sources: readonly string[]): Promise<void> {
  for (const source of sources) {
    if (asked.has(source)) continue;
    asked.add(source);
    // Not worth a message. The fight loads it again.
    await download(source).catch(() => asked.delete(source));
  }
}

/**
 * Loads what a fight will need while the player is still in the menus.
 *
 * @param heroIds - The heroes who will probably fight.
 * @param planets - The planets whose battlegrounds will probably be shown.
 */
export async function warmUp(heroIds: readonly HeroId[], planets: readonly string[]): Promise<void> {
  const grounds = [...planets, LAST_GROUND].map((planet) => getGround(planet).source);
  const sheets = heroIds.flatMap((heroId) => {
    const { poses, effects } = getSheets(heroId);
    return [poses, effects];
  });
  await keep([SHARED_EFFECTS.url, ...sheets, ...grounds]);
  onMixerReady(() => void prepareEffects(EFFECT_NAMES));
  // Last, because it is large and only needed when the fight starts.
  await import("./create-stage");
}
