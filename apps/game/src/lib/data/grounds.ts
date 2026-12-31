import type { SongName } from "@/lib/audio/sound-files";

/** What floats in the air of a place. The fight decides how each one looks and moves. */
export type AirName =
  | "fireflies"
  | "embers"
  | "moondust"
  | "sand"
  | "bloodglass"
  | "snow"
  | "void"
  | "feathers"
  | "storm"
  | "incense";

/** A place to fight. */
export interface GroundSource {
  /** The address of its picture. */
  source: string;
  /** The color of its ground in shadow. */
  shadow: number;
  /** What floats in its air. */
  air: AirName;
}

/** What tells one place from another. */
interface GroundEntry extends Omit<GroundSource, "source"> {
  /** The name of its pictures and its music. */
  file: Exclude<SongName, "theme">;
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
const TITLES = import.meta.glob<string>("@/assets/titles/*.webp", {
  eager: true,
  query: "?url",
  import: "default",
});
const GROUNDS = {
  Verdara: { file: "verdara", shadow: 0x0b120c, air: "fireflies" },
  Agnis: { file: "agnis", shadow: 0x120806, air: "embers" },
  Noctis: { file: "noctis", shadow: 0x0d0a16, air: "moondust" },
  Kharun: { file: "kharun", shadow: 0x24170c, air: "sand" },
  Raktis: { file: "raktis", shadow: 0x140607, air: "bloodglass" },
  Himara: { file: "himara", shadow: 0x34495c, air: "snow" },
  Umbra: { file: "umbra", shadow: 0x0a0812, air: "void" },
  Celestia: { file: "celestia", shadow: 0x5c5446, air: "feathers" },
  Vajra: { file: "vajra", shadow: 0x0c0e14, air: "storm" },
  Sanctum: { file: "sanctum", shadow: 0x4a4233, air: "incense" },
} as const satisfies Record<string, GroundEntry>;

/** Where a tie is decided: in the dark between all planets. It also stands in for unknown ones. */
export const LAST_GROUND = "Umbra" satisfies keyof typeof GROUNDS;

/** The planets whose battlegrounds the player can choose from. */
export const GROUND_NAMES: readonly string[] = Object.keys(GROUNDS);

/**
 * Finds what is known about a planet's battleground.
 *
 * @param planet - The planet's name.
 * @returns The place, or {@link LAST_GROUND} for an unknown planet.
 */
function getEntry(planet: string): GroundEntry {
  const isKnown = Object.hasOwn(GROUNDS, planet);
  return GROUNDS[isKnown ? (planet as keyof typeof GROUNDS) : LAST_GROUND];
}

/**
 * Finds a picture by the name of its file.
 *
 * @param pictures - The addresses of the pictures, by path.
 * @param file - The name.
 * @returns The picture's address.
 */
function findPicture(pictures: Readonly<Record<string, string>>, file: string): string {
  const [, source] = Object.entries(pictures).find(([path]) => path.endsWith(`/${file}.webp`)) ?? [];
  if (source === undefined) throw new Error(`The picture ${file} is missing.`);
  return source;
}

/**
 * Finds the small picture of a battleground, for lists that show many at once.
 *
 * @param planet - One of {@link GROUND_NAMES}.
 * @returns The picture's address.
 */
export function getGroundPreview(planet: string): string {
  return findPicture(PREVIEWS, getEntry(planet).file);
}

/**
 * Finds the name of the game in the lettering of a planet, such as ice blocks
 * for a frozen one. It is white on nothing, to be used as a stencil.
 *
 * @param planet - The planet's name.
 * @returns The picture's address.
 */
export function getGroundTitle(planet: string): string {
  return findPicture(TITLES, getEntry(planet).file);
}

/**
 * Finds the music of a planet's battleground.
 *
 * @param planet - The planet's name.
 * @returns The song.
 */
export function getGroundMusic(planet: string): SongName {
  return getEntry(planet).file;
}

/**
 * Finds a planet's battleground. Fights and hero pages show the same picture.
 *
 * @param planet - The planet's name.
 * @returns The place, or {@link LAST_GROUND} for an unknown planet.
 */
export function getGround(planet: string): GroundSource {
  const { file, shadow, air } = getEntry(planet);
  return { source: findPicture(FILES, file), shadow, air };
}
