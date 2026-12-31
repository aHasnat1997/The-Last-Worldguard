import type * as Phaser from "phaser";

import type { EffectKey, EffectPicture } from "./effect-art";
import { mix } from "./numbers";

/** A picture that moves by itself and disappears. */
export interface SpriteOptions {
  /** The picture. */
  key: EffectKey;
  /** Where it starts. */
  x: number;
  /** Where it starts. */
  y: number;
  /** How many steps it lives. */
  life: number;
  /** Its size at the start and the end. */
  size: readonly [number, number];
  /** Height compared with the size, at the start and the end. For flat or thin pictures. */
  thin?: readonly [number, number];
  /** How visible it is at the start and the end. */
  alpha?: readonly [number, number];
  /** Speed to the right. */
  vx?: number;
  /** Speed downwards. */
  vy?: number;
  /** Change of the downward speed in each step. */
  gravity?: number;
  /** Share of the speed kept in each step. */
  drag?: number;
  /** Turn at the start, in radians. */
  angle?: number;
  /** Turn in each step. */
  spin?: number;
  /** Lightens what is behind it. */
  glows?: boolean;
  /** Mirrors the picture, for effects that go left. */
  mirrored?: boolean;
}

/** Creates, moves and reuses the small pictures of the effects. */
export interface Sprites {
  /** Holds all of them, so they can be moved in front. */
  layer: Phaser.GameObjects.Container;
  /** Adds one. */
  add: (options: SpriteOptions) => void;
  /** Moves all of them on by some steps, which may be a fraction. */
  update: (steps: number) => void;
}

interface Live {
  /** The picture on the stage. */
  image: Phaser.GameObjects.Image;
  /** How it behaves. */
  options: SpriteOptions;
  /** Steps since it was added. */
  age: number;
  /** Current speed to the right. */
  vx: number;
  /** Current speed downwards. */
  vy: number;
}

/** Enough for the busiest moment. Beyond it, new ones are left out. */
const MAX_SPRITES = 420;
const ADDITIVE = 1;
const NORMAL = 0;

/**
 * Prepares the small pictures of the effects.
 *
 * @param scene - The scene they belong to.
 * @param layer - What to add them to.
 * @param pictures - The effect pictures.
 * @returns The controls.
 */
export function createSprites(
  scene: Phaser.Scene,
  layer: Phaser.GameObjects.Container,
  pictures: readonly EffectPicture[],
): Sprites {
  const origins = new Map(pictures.map(({ key, origin }) => [key, origin]));
  const spare: Phaser.GameObjects.Image[] = [];
  let live: Live[] = [];

  return {
    layer,
    add: (options) => {
      if (live.length >= MAX_SPRITES) return;
      let image = spare.pop();
      if (!image) {
        image = scene.add.image(0, 0, options.key);
        layer.add(image);
      }
      const { x = 0.5, y = 0.5 } = origins.get(options.key) ?? {};
      image
        .setTexture(options.key)
        .setOrigin(x, y)
        .setPosition(options.x, options.y)
        .setRotation(options.angle ?? 0)
        .setBlendMode(options.glows ? ADDITIVE : NORMAL)
        .setVisible(false);
      layer.bringToTop(image);
      live.push({
        image,
        options,
        age: 0,
        vx: options.vx ?? 0,
        vy: options.vy ?? 0,
      });
    },
    update: (steps) => {
      live = live.filter((sprite) => {
        const { image, options } = sprite;
        sprite.age += steps;
        const progress = sprite.age / options.life;
        if (progress >= 1) {
          image.setVisible(false);
          spare.push(image);
          return false;
        }
        const drag = (options.drag ?? 1) ** steps;
        sprite.vx *= drag;
        sprite.vy = sprite.vy * drag + (options.gravity ?? 0) * steps;
        image.x += sprite.vx * steps;
        image.y += sprite.vy * steps;
        image.rotation += (options.spin ?? 0) * steps;
        const [from, to] = options.alpha ?? [1, 0];
        const size = mix(...options.size, progress);
        const height = size * mix(...(options.thin ?? [1, 1]), progress);
        image
          .setVisible(true)
          .setScale(options.mirrored ? -size : size, height)
          .setAlpha(mix(from, to, progress ** 2));
        return true;
      });
    },
  };
}
