import type * as Phaser from "phaser";

import type { EffectKey, EffectPicture } from "./effect-art";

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
  /** The picture it turns into halfway through. */
  dissolvesTo?: EffectKey;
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
  /** Multiplies the picture's colors. */
  tint?: number;
  /** Lightens what is behind it. */
  glows?: boolean;
  /** Mirrors the picture, for effects that go left. */
  mirrored?: boolean;
  /** Steps to wait before it appears. */
  delay?: number;
  /** Jumps to its full size and settles, like something breaking out. */
  pops?: boolean;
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
const POP_SHARE = 0.18;
const ADDITIVE = 1;
const NORMAL = 0;

/**
 * Finds the size of a picture at a moment of its life.
 *
 * @param options - Its options.
 * @param progress - From 0 to 1.
 * @returns The size.
 */
function getSize({ size: [from, to], pops }: SpriteOptions, progress: number): number {
  if (!pops) return from + (to - from) * progress;
  if (progress < POP_SHARE) return from * 1.12 * Math.sin((progress / POP_SHARE) * (Math.PI / 2));
  const rest = (progress - POP_SHARE) / (1 - POP_SHARE);
  return from * (1 + 0.12 * (1 - Math.min(1, rest * 4))) + (to - from) * rest ** 3;
}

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
        .setTint(options.tint ?? 0xffffff)
        .setBlendMode(options.glows ? ADDITIVE : NORMAL)
        .setVisible(false);
      layer.bringToTop(image);
      live.push({
        image,
        options,
        age: -(options.delay ?? 0),
        vx: options.vx ?? 0,
        vy: options.vy ?? 0,
      });
    },
    update: (steps) => {
      live = live.filter((sprite) => {
        const { image, options } = sprite;
        sprite.age += steps;
        if (sprite.age < 0) return true;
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
        const size = getSize(options, progress);
        const [thick, thin] = options.thin ?? [1, 1];
        const height = size * (thick + (thin - thick) * progress);
        if (options.dissolvesTo && progress > 0.45) image.setTexture(options.dissolvesTo);
        image
          .setVisible(true)
          .setScale(options.mirrored ? -size : size, height)
          .setAlpha(from + (to - from) * progress ** 2);
        return true;
      });
    },
  };
}
