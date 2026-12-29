/** The pictures of a place, from the farthest to the nearest. */
const LAYERS = ["sky", "far", "near", "front"] as const;

/** One of the pictures a place is made of. */
export type LayerName = (typeof LAYERS)[number];

/** Where to find one of the pictures of a place. */
export interface LayerSource {
  /** How far away it is. */
  name: LayerName;
  /** The picture's address. Everything but the sky is see-through in parts. */
  source: string;
}

/** A place to fight. */
export interface GroundSource {
  /** Its pictures, from the farthest to the nearest. */
  layers: readonly LayerSource[];
  /** The color of its ground in shadow. */
  shadow: number;
}

/** What tells one place from another. */
interface GroundEntry {
  /** The start of the names of its files. */
  file: string;
  /** The color of its ground in shadow. */
  shadow: number;
}

const PREVIEWS = import.meta.glob<string>("@/assets/grounds/previews/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const FILES = import.meta.glob<string>("@/assets/grounds/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
/** Where a tie is decided. It belongs to nobody. */
const BROKEN_MOON: GroundEntry = { file: "moon", shadow: 0x110f0f };
const GROUNDS: Readonly<Partial<Record<string, GroundEntry>>> = {
  Zarok: { file: "zarok", shadow: 0x100c0a },
  Nivara: { file: "nivara", shadow: 0x1d262a },
  Tarshan: { file: "tarshan", shadow: 0x0c0b0f },
  Ossar: { file: "ossar", shadow: 0x181510 },
  Solkai: { file: "solkai", shadow: 0x150d0b },
  Aurel: { file: "aurel", shadow: 0x19140f },
  Karvos: { file: "karvos", shadow: 0x0f0808 },
  Umbra: { file: "umbra", shadow: 0x0c0f0c },
  Nox: { file: "nox", shadow: 0x0f0b12 },
  Elyra: { file: "elyra", shadow: 0x1e2020 },
};

/** The planets whose battlegrounds the player can choose from. */
export const GROUND_NAMES: readonly string[] = Object.keys(GROUNDS);

/**
 * Finds the small picture of a battleground, for lists that show many at once.
 *
 * @param planet - One of {@link GROUND_NAMES}.
 * @returns The picture's address.
 */
export function getGroundPreview(planet: string): string {
  const file = GROUNDS[planet]?.file;
  const [, source] =
    Object.entries(PREVIEWS).find(([path]) => path.endsWith(`/${String(file)}.webp`)) ?? [];
  if (source === undefined) throw new Error(`The preview of ${planet} is missing.`);
  return source;
}

/**
 * Finds a planet's battleground. Fights and hero pages show the same pictures.
 *
 * @param planet - The planet's name. Leave it out for the broken moon, which
 * also stands in for unknown planets.
 * @returns The place.
 */
export function getGround(planet?: string): GroundSource {
  const { file, shadow } = (planet === undefined ? undefined : GROUNDS[planet]) ?? BROKEN_MOON;
  const layers = LAYERS.map((name) => {
    const [, source] =
      Object.entries(FILES).find(([path]) => path.endsWith(`/${file}-${name}.webp`)) ?? [];
    if (source === undefined) throw new Error(`The picture ${file}-${name} is missing.`);
    return { name, source };
  });
  return { layers, shadow };
}
