import type { PlanetName } from "@The-Last-Worldguard/characters/lore";

import agnis from "@/assets/planets/agnis.webp";
import celestia from "@/assets/planets/celestia.webp";
import himara from "@/assets/planets/himara.webp";
import kharun from "@/assets/planets/kharun.webp";
import noctis from "@/assets/planets/noctis.webp";
import raktis from "@/assets/planets/raktis.webp";
import sanctum from "@/assets/planets/sanctum.webp";
import umbra from "@/assets/planets/umbra.webp";
import vajra from "@/assets/planets/vajra.webp";
import verdara from "@/assets/planets/verdara.webp";

/** One way a planet can look from space. */
export interface PlanetLook {
  /** The look's name. */
  name: string;
  /** What there is to see, for people who cannot see the picture. */
  details: string;
  /** The picture's address. */
  source: string;
}

/** Every look the player can give their planet, under the name of the planet that has it by nature. */
export const PLANET_LOOKS = {
  Verdara: { name: "Jungle", details: "golden forests around green seas", source: verdara },
  Agnis: { name: "Lava", details: "black rock around a burning sea", source: agnis },
  Noctis: { name: "Moonlit", details: "dark land under violet mist", source: noctis },
  Kharun: { name: "Desert", details: "sand and red stone without water", source: kharun },
  Raktis: { name: "Crystal", details: "covered in blood-red crystal", source: raktis },
  Himara: { name: "Frozen", details: "blue glaciers and frozen seas", source: himara },
  Umbra: { name: "Eclipse", details: "black, with violet light breaking through", source: umbra },
  Celestia: { name: "Cloud", details: "white land between golden clouds", source: celestia },
  Vajra: { name: "Storm", details: "bronze islands under a dark storm", source: vajra },
  Sanctum: { name: "Holy", details: "pale, with veins of gold", source: sanctum },
} as const satisfies Record<PlanetName, PlanetLook>;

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
