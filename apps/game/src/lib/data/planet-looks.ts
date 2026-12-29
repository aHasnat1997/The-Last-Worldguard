import burning from "@/assets/planets/burning.webp";
import forest from "@/assets/planets/forest.webp";
import frozen from "@/assets/planets/frozen.webp";
import shattered from "@/assets/planets/shattered.webp";
import storm from "@/assets/planets/storm.webp";
import city from "@/assets/planets/zarok.webp";

/** One way a planet can look from space. */
export interface PlanetLook {
  /** The look's name. */
  name: string;
  /** What there is to see, for people who cannot see the picture. */
  details: string;
  /** The picture's address. */
  source: string;
}

/** Every look the player can give their planet. */
export const PLANET_LOOKS = {
  city: { name: "Ringed city", details: "with its city and red ring", source: city },
  frozen: { name: "Frozen", details: "covered in ice, with crystals at the top", source: frozen },
  burning: { name: "Burning", details: "with volcanoes and rivers of lava", source: burning },
  forest: { name: "Forest", details: "green, with giant trees and lakes", source: forest },
  storm: { name: "Storm", details: "wrapped in violet storms, with thin rings", source: storm },
  shattered: { name: "Shattered", details: "broken open to its glowing core", source: shattered },
} as const satisfies Record<string, PlanetLook>;

/** Identifies one of the {@link PLANET_LOOKS}. */
export type PlanetLookId = keyof typeof PLANET_LOOKS;

/** The looks in the order in which they are shown. */
export const PLANET_LOOK_IDS = Object.keys(PLANET_LOOKS) as readonly PlanetLookId[];

/**
 * Checks whether a text identifies a look.
 *
 * @param value - The text.
 * @returns Whether it does.
 */
export function isPlanetLookId(value: string): value is PlanetLookId {
  return Object.hasOwn(PLANET_LOOKS, value);
}
