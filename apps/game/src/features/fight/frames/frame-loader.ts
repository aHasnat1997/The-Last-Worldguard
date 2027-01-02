import {
  DRAWN_HEROES,
  SHARED_EFFECTS,
  SMALL_SHEET,
  type DrawnHero,
  type Frame,
  type SharedEffectName,
} from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import type { Watch } from "@/lib/download";
import type { HeroId } from "@/types/hero";

import { loadImage } from "../stage/load-image";
import { recolor } from "../stage/recolor";

/** A hero with every sheet loaded. */
export interface FrameArt {
  /** Where the drawings are on the sheets. */
  hero: DrawnHero;
  /** The sheet with the hero. */
  poses: HTMLImageElement;
  /** The size of that sheet, as a share of the one the places were measured on. */
  posesZoom: number;
  /** The sheet with the hero's own effects. */
  effects: HTMLImageElement;
  /** The sheet with the shared effects, in the hero's colors. */
  shared: HTMLCanvasElement;
}

/** Phones held sideways. The styles call them "short". */
const PHONE = "(max-height: 30rem)";

/** Dust has the color of the ground, not of the hero. */
const DUST = ["dust_land", "dust_dash"] as const satisfies readonly SharedEffectName[];

/**
 * Paints the shared effects in the colors of a hero.
 *
 * @param sheet - The sheet, in the colors of fire.
 * @param hero - The hero.
 * @returns The new sheet. Dust is as it was.
 */
function paintShared(sheet: HTMLImageElement, { colors }: DrawnHero): HTMLCanvasElement {
  const canvas = recolor(sheet, colors);
  const context = canvas.getContext("2d");
  for (const name of DUST) {
    const { x, y, width, height } = SHARED_EFFECTS.frames[name];
    context?.clearRect(x, y, width, height);
    context?.drawImage(sheet, x, y, width, height, x, y, width, height);
  }
  return canvas;
}

/**
 * Picks the sheets of a hero that fit this device.
 *
 * @param heroId - The hero.
 * @returns The addresses of both sheets, and the size of the one with the hero.
 */
export function getSheets(heroId: HeroId): { poses: string; effects: string; zoom: number } {
  const { poses, effects } = DRAWN_HEROES[heroId];
  // Two big sheets need more memory than some phones have, and nobody could see the difference there.
  const isPhone = window.matchMedia(PHONE).matches;
  return {
    poses: isPhone ? poses.small : poses.url,
    effects: effects.url,
    zoom: isPhone ? SMALL_SHEET : 1,
  };
}

/**
 * Loads the sheets of a hero.
 *
 * @param heroId - The hero.
 * @param addFile - Counts a file for the player. Called for every sheet.
 * @returns The sheets.
 */
export async function loadFrameArt(heroId: HeroId, addFile: () => Watch): Promise<FrameArt> {
  const hero = DRAWN_HEROES[heroId];
  const sheets = getSheets(heroId);
  const [poses, effects, shared] = await Promise.all([
    loadImage(sheets.poses, addFile()),
    loadImage(sheets.effects, addFile()),
    loadImage(SHARED_EFFECTS.url, addFile()),
  ]);
  return {
    hero,
    poses,
    posesZoom: sheets.zoom,
    effects,
    shared: paintShared(shared, hero),
  };
}

/**
 * Hands a sheet and the places of its drawings to Phaser. Does nothing when
 * the other fighter has already done it.
 *
 * @param scene - The scene.
 * @param key - The name of the sheet from now on.
 * @param sheet - The sheet.
 * @param frames - Its drawings.
 * @param zoom - The size of the sheet, as a share of the one the places were measured on.
 */
export function addAtlas(
  scene: Phaser.Scene,
  key: string,
  sheet: HTMLImageElement | HTMLCanvasElement,
  frames: Readonly<Record<string, Frame>>,
  zoom = 1,
): void {
  if (scene.textures.exists(key)) return;
  const texture =
    sheet instanceof HTMLCanvasElement
      ? scene.textures.addCanvas(key, sheet)
      : scene.textures.addImage(key, sheet);
  for (const [name, { x, y, width, height }] of Object.entries(frames)) {
    texture?.add(name, 0, x * zoom, y * zoom, width * zoom, height * zoom);
  }
}

/**
 * Shows a drawing in the right place and size.
 *
 * @param image - What shows it. Its position is the point between the feet, or
 * the middle of an effect.
 * @param key - The name of the sheet.
 * @param name - The name of the drawing.
 * @param frame - Where it is on the sheet.
 * @param size - Pixels of the arena for each pixel of the drawing.
 */
export function showFrame(
  image: Phaser.GameObjects.Image,
  key: string,
  name: string,
  { width, height, scale, left, top }: Frame,
  size: number,
): void {
  image
    .setTexture(key, name)
    .setOrigin(-left / (width * scale), -top / (height * scale))
    // On a small sheet the same drawing has fewer pixels.
    .setScale((size * scale * width) / image.width);
}
