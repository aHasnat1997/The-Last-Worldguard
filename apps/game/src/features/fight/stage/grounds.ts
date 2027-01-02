import { getGround, type GroundSource } from "@/lib/data/grounds";

import type { Watch } from "@/lib/download";

import { loadImage } from "./load-image";

/** A place whose picture has been loaded. */
export interface Ground extends Omit<GroundSource, "source"> {
  /** The picture. */
  image: HTMLImageElement;
}

/**
 * Loads a planet's battleground.
 *
 * @param planet - The planet's name.
 * @param watch - Called whenever a part of the picture has arrived.
 * @returns The place.
 */
export async function loadGround(planet: string, watch: Watch): Promise<Ground> {
  const { source, shadow, air } = getGround(planet);
  return { image: await loadImage(source, watch), shadow, air };
}
