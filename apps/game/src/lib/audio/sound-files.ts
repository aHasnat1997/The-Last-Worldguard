import lengths from "@/assets/music/lengths.json";

const MUSIC = import.meta.glob<string>("@/assets/music/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});
const EFFECTS = import.meta.glob<string>("@/assets/effects/*.mp3", {
  eager: true,
  query: "?url",
  import: "default",
});

/** Music that repeats until something else plays: one song per planet, and the theme of the menus. */
export type SongName = Exclude<keyof typeof lengths, "margin">;

/** Music that is played once, after a fight. */
export type EndingName = "won" | "lost";

/** All music. */
export type MusicName = SongName | EndingName;

/** How loud each sound is next to the others, from 0 to 1. The files are all equally loud. */
export const EFFECT_LEVELS = {
  "hit-light": 0.62,
  "hit-heavy": 0.8,
  "hit-power": 0.88,
  "hit-super": 1,
  guard: 0.5,
  "swing-light": 0.2,
  "swing-heavy": 0.3,
  jump: 0.2,
  land: 0.28,
  dash: 0.32,
  floor: 0.62,
  knockout: 1,
  "round-start": 0.6,
  fight: 0.75,
  bell: 0.45,
  "super-start": 0.85,
  "fire-charge": 0.35,
  "fire-shot": 0.6,
  "fire-burst": 0.6,
  "fire-super": 0.8,
  "ice-charge": 0.3,
  "ice-shot": 0.55,
  "ice-burst": 0.65,
  "ice-super": 0.85,
  "storm-charge": 0.35,
  "storm-shot": 0.6,
  "storm-burst": 0.65,
  "storm-super": 0.8,
  "menu-move": 0.35,
  "menu-accept": 0.6,
  "menu-back": 0.6,
  "menu-denied": 0.6,
} as const satisfies Record<string, number>;

/** The name of a short sound. It can have several recordings. */
export type EffectName = keyof typeof EFFECT_LEVELS;

/** Every short sound. */
export const EFFECT_NAMES = Object.keys(EFFECT_LEVELS) as readonly EffectName[];

/** Where a song starts again, in seconds. */
export interface Loop {
  /** Where the repeated part starts. */
  start: number;
  /** Where it ends. */
  end: number;
}

/**
 * Finds the file of a piece of music.
 *
 * @param name - The music.
 * @returns Its address.
 */
export function getMusicFile(name: MusicName): string {
  const [, source] = Object.entries(MUSIC).find(([path]) => path.endsWith(`/${name}.mp3`)) ?? [];
  if (source === undefined) throw new Error(`The music ${name} is missing.`);
  return source;
}

/**
 * Finds the part of a song that repeats without a gap. The file has a little
 * more music on both sides, because browsers add silence to the ends of MP3s.
 *
 * @param name - The music.
 * @returns The part, or null for music that is played once.
 */
export function getLoop(name: MusicName): Loop | null {
  if (name === "won" || name === "lost") return null;
  return { start: lengths.margin, end: lengths.margin + lengths[name] };
}

/**
 * Finds all recordings of a short sound.
 *
 * @param name - The sound.
 * @returns Their addresses.
 */
export function getEffectFiles(name: EffectName): string[] {
  const pattern = new RegExp(`/${name}-\\d+\\.mp3$`);
  return Object.entries(EFFECTS)
    .filter(([path]) => pattern.test(path))
    .map(([, source]) => source);
}
