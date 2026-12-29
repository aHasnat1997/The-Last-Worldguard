import { getGround, type LayerName } from "@/lib/data/grounds";

import { loadImage } from "./load-image";

/** A picture of a place that is ready to be drawn. */
export interface GroundLayer {
  /** How far away it is. */
  name: LayerName;
  /** The picture. */
  image: HTMLImageElement;
}

/** A place whose pictures have been loaded. */
export interface Ground {
  /** Its pictures, from the farthest to the nearest. */
  layers: readonly GroundLayer[];
  /** The color of its ground in shadow. */
  shadow: number;
}

/**
 * Loads a planet's battleground.
 *
 * @param planet - The planet's name. Leave it out for the broken moon.
 * @returns The place.
 */
export async function loadGround(planet?: string): Promise<Ground> {
  const { layers, shadow } = getGround(planet);
  const loaded = await Promise.all(
    layers.map(async ({ name, source }) => ({ name, image: await loadImage(source) })),
  );
  return { layers: loaded, shadow };
}
