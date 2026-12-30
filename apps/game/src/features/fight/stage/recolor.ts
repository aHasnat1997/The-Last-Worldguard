import { FIRE, type EffectColors } from "@The-Last-Worldguard/characters";

import { clamp, mix, smoothstep } from "./numbers";

/** Numbers per pixel: red, green, blue and opacity. */
const PIXEL = 4;
/** Red and blue differ by this much between gray smoke and fire. Between them only a part changes. */
const WARMTH = { from: 10, to: 30 };

type Rgb = readonly [number, number, number];

/**
 * Takes a color apart.
 *
 * @param color - The color as one number.
 * @returns Red, green and blue.
 */
function toRgb(color: number): Rgb {
  return [color >> 16, (color >> 8) & 0xff, color & 0xff];
}

/**
 * Finds how bright a color looks.
 *
 * @param rgb - The color.
 * @returns From 0 to 255.
 */
function getLight([red, green, blue]: Rgb): number {
  return red * 0.3 + green * 0.59 + blue * 0.11;
}

/**
 * Lists the new color for every brightness.
 *
 * @param colors - The new colors.
 * @returns 256 colors.
 */
function createRamp(colors: EffectColors): Rgb[] {
  const [edge, main, core] = FIRE.map((color) => getLight(toRgb(color))) as [number, number, number];
  const [newEdge, newMain, newCore] = colors.map(toRgb) as [Rgb, Rgb, Rgb];
  return Array.from({ length: 256 }, (_, light) => {
    const isDark = light < main;
    const [from, to] = isDark ? [newEdge, newMain] : [newMain, newCore];
    const share = isDark ? (light - edge) / (main - edge) : (light - main) / (core - main);
    const blend = (index: 0 | 1 | 2) => mix(from[index], to[index], clamp(share, 0, 1));
    return [blend(0), blend(1), blend(2)];
  });
}

/**
 * Gives fire other colors. Smoke and stones stay gray.
 *
 * @param data - The pixels, as red, green, blue and opacity. They are changed.
 * @param colors - The new colors.
 */
export function repaint(data: Uint8ClampedArray, colors: EffectColors): void {
  const ramp = createRamp(colors);
  for (let at = 0; at < data.length; at += PIXEL) {
    if (!data[at + 3]) continue;
    const old: Rgb = [data[at] ?? 0, data[at + 1] ?? 0, data[at + 2] ?? 0];
    const share = smoothstep(WARMTH.from, WARMTH.to, old[0] - old[2]);
    const next = ramp[Math.round(getLight(old))];
    if (share === 0 || !next) continue;
    for (const index of [0, 1, 2] as const) data[at + index] = mix(old[index], next[index], share);
  }
}

/**
 * Copies a sheet in other colors.
 *
 * @param image - The sheet.
 * @param colors - The new colors, or null to keep the old ones.
 * @returns The copy.
 */
export function recolor(image: HTMLImageElement, colors: EffectColors | null): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  context.drawImage(image, 0, 0);
  if (!colors || colors === FIRE) return canvas;
  const picture = context.getImageData(0, 0, canvas.width, canvas.height);
  repaint(picture.data, colors);
  context.putImageData(picture, 0, 0);
  return canvas;
}
