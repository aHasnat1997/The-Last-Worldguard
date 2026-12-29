/** Longer names do not fit next to a fighter's name during a fight. */
export const MAX_PLANET_NAME = 14;

/**
 * Tidies up a name the player typed.
 *
 * @param text - What they typed.
 * @returns The name without extra spaces, cut to {@link MAX_PLANET_NAME}.
 * Empty when there was nothing but spaces.
 */
export function cleanPlanetName(text: string): string {
  return text.replace(/\s+/g, " ").trim().slice(0, MAX_PLANET_NAME).trim();
}
