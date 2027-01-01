import { getGround, type GroundSource } from "@/lib/data/grounds";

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
 * @returns The place.
 */
export async function loadGround(planet: string): Promise<Ground> {
  const { source, shadow, air } = getGround(planet);
  return { image: await loadImage(source), shadow, air };
}
