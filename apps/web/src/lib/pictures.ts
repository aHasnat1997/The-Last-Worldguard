import type { HeroId, PlanetName, PowerId } from "@The-Last-Worldguard/characters/lore";
import type { ImageMetadata } from "astro";

type Pictures = Record<string, ImageMetadata>;

// The game and the characters package own these. The website only shows them.
const FIGURES = import.meta.glob<ImageMetadata>("../../../../packages/characters/src/heroes/*/assets/figure.webp", { eager: true, import: "default" });
const PORTRAITS = import.meta.glob<ImageMetadata>("../../../../packages/characters/src/heroes/*/assets/portrait.webp", { eager: true, import: "default" });
const GROUNDS = import.meta.glob<ImageMetadata>("../../../game/src/assets/grounds/*.webp", { eager: true, import: "default" });
const GLOBES = import.meta.glob<ImageMetadata>("../assets/globes/*.webp", { eager: true, import: "default" });
const POWERS = import.meta.glob<ImageMetadata>("../assets/powers/*.webp", { eager: true, import: "default" });
const SHEETS = import.meta.glob<ImageMetadata>("../assets/fight/*.webp", { eager: true, import: "default" });
const WINS = import.meta.glob<ImageMetadata>("../assets/wins/*.webp", { eager: true, import: "default" });
const CARDS = import.meta.glob<ImageMetadata>("../assets/cards/*.jpg", { eager: true, import: "default" });

/**
 * Finds a picture by the end of its path.
 *
 * @param pictures - Where to look.
 * @param ending - The end of the path.
 * @returns The picture.
 */
function find(pictures: Pictures, ending: string): ImageMetadata {
  const picture = Object.entries(pictures).find(([path]) => path.endsWith(ending))?.[1];
  if (!picture) throw new Error(`The picture ${ending} is missing.`);
  return picture;
}

/**
 * Finds the pictures of a hero.
 *
 * @param id - The hero.
 * @returns The figure and the face.
 */
export function getHeroPictures(id: HeroId): Record<"figure" | "portrait", ImageMetadata> {
  return {
    figure: find(FIGURES, `/${id}/assets/figure.webp`),
    portrait: find(PORTRAITS, `/${id}/assets/portrait.webp`),
  };
}

/**
 * Finds the painting of a planet's battleground.
 *
 * @param planet - The planet.
 * @returns The painting.
 */
export function getGround(planet: PlanetName): ImageMetadata {
  return find(GROUNDS, `/${planet.toLowerCase()}.webp`);
}

/**
 * Finds the map of a planet's surface.
 *
 * @param planet - The planet.
 * @returns The map, to be wrapped around a ball.
 */
export function getGlobe(planet: PlanetName): ImageMetadata {
  return find(GLOBES, `/${planet.toLowerCase()}.webp`);
}

/**
 * Finds the drawing of a power.
 *
 * @param id - The hero.
 * @param power - The power.
 * @returns The drawing.
 */
export function getPowerPicture(id: HeroId, power: PowerId): ImageMetadata {
  return find(POWERS, `/${id}-${power}.webp`);
}

/**
 * Finds the drawings of a hero for the fight.
 *
 * @param id - One of the two heroes who fight on the website.
 * @returns The sheet.
 */
export function getFightSheet(id: "himani" | "kankal"): ImageMetadata {
  return find(SHEETS, `/${id}.webp`);
}

/**
 * Finds the drawings of a hero's winning action.
 *
 * @param id - The hero.
 * @returns The sheet.
 */
export function getWinSheet(id: HeroId): ImageMetadata {
  return find(WINS, `/${id}.webp`);
}

/**
 * Finds the picture that is shown when somebody shares a link.
 *
 * @param name - A hero, or "game" for all other pages.
 * @returns The picture, 1200 by 630.
 */
export function getCard(name: HeroId | "game"): ImageMetadata {
  return find(CARDS, `/${name}.jpg`);
}
