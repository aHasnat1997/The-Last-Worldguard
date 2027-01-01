import { HERO_PROFILES, HERO_SUMMARIES, type HeroId, type PlanetName } from "@The-Last-Worldguard/characters/lore";
import { getImage } from "astro:assets";

import { getFightSheet, getGlobe, getGround, getHeroPictures, getWinSheet } from "./pictures";
import { HERO_LIGHT, PLANET_AIR } from "./places";
import type { DrawingSheet, FigurePoint, GlobeArt, HeroArt, PlaceArt, SheetArt, WinArt, WinPose } from "./scene-data";

// Made together with the sheets by scripts/make-heroes.py.
const WIN_SHEETS = import.meta.glob<DrawingSheet<WinPose>>("../assets/wins/*.json", { eager: true, import: "default" });
const SMALL_FIGURE = 518;
const SMALL_SHEET = 1000;
const SMALL_GROUND = 960;
const FIGURE_SHAPE = 1035 / 1200;

/**
 * Collects the pictures of a hero for the stage.
 *
 * @param id - The hero.
 * @returns Their addresses.
 */
export async function getHeroArt(id: HeroId): Promise<HeroArt> {
  const { figure } = getHeroPictures(id);
  const small = await getImage({ src: figure, width: SMALL_FIGURE, format: "webp" });
  return {
    id,
    name: HERO_SUMMARIES[id].name,
    figure: figure.src,
    small: small.src,
    glow: HERO_LIGHT[id],
  };
}

/**
 * Collects the winning action of a hero for the stage.
 *
 * @param id - The hero.
 * @returns The drawings and where each one is.
 */
export async function getWinArt(id: HeroId): Promise<WinArt> {
  const sheet = WIN_SHEETS[`../assets/wins/${id}.json`];
  if (!sheet) throw new Error(`The winning action of ${id} is missing.`);
  const picture = getWinSheet(id);
  const small = await getImage({ src: picture, width: SMALL_SHEET, format: "webp" });
  return { name: HERO_SUMMARIES[id].name, glow: HERO_LIGHT[id], picture: picture.src, small: small.src, sheet };
}

/**
 * Collects the painting of a planet's ground for the stage.
 *
 * @param planet - The planet.
 * @returns Its addresses.
 */
export async function getPlaceArt(planet: PlanetName): Promise<PlaceArt> {
  const ground = getGround(planet);
  const small = await getImage({ src: ground, width: SMALL_GROUND, format: "webp" });
  return { picture: ground.src, small: small.src, air: PLANET_AIR[planet] };
}

/**
 * Collects what the stage needs for a turning planet.
 *
 * @param id - The hero who guards it.
 * @returns The map and the color of its air.
 */
export function getGlobeArt(id: HeroId): GlobeArt {
  return { map: getGlobe(HERO_SUMMARIES[id].planet).src, glow: HERO_LIGHT[id] };
}

/**
 * Collects what the stage needs for a fighter.
 *
 * @param id - One of the two heroes who fight on the website.
 * @returns The sheet and the color of their power.
 */
export function getSheetArt(id: "himani" | "kankal"): SheetArt {
  return { id, sheet: getFightSheet(id).src, glow: HERO_LIGHT[id] };
}

/**
 * Finds what the close-ups in the game show, as points of the figure.
 *
 * @param id - The hero.
 * @returns The points, such as the crown and the weapon.
 */
export function getCloseUps(id: HeroId): FigurePoint[] {
  const middle = 50;
  return HERO_PROFILES[id].details.map(({ crop }) => ({
    x: (middle - crop.left) / crop.width,
    y: ((middle - crop.top) * FIGURE_SHAPE) / crop.width,
  }));
}
