import type { Frame } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import type { Point } from "../stage/point";
import { mix } from "../stage/numbers";
import { showFrame } from "./frame-loader";

/** One drawing of an effect. */
export interface EffectFrame {
  /** The name of the sheet. */
  key: string;
  /** The name of the drawing. */
  name: string;
  /** Where it is on the sheet. */
  frame: Frame;
}

/** How an effect looks and moves. */
export interface AtlasEffectOptions {
  /** Its drawings, shown one after the other. */
  drawings: readonly EffectFrame[];
  /** Where it is. */
  point: Point;
  /** What to add it to. */
  layer: Phaser.GameObjects.Container;
  /** 1 when it goes right, -1 when it goes left. */
  facing: 1 | -1;
  /** Steps until it is gone. A repeating effect starts again. */
  life: number;
  /** Steps to wait before it appears. */
  delay?: number;
  /** Its size at the start and the end, in pixels of the arena per pixel of the drawing. */
  size: readonly [from: number, to: number];
  /** How visible it is at the start and the end. 1 and 0 when left out. */
  alpha?: readonly [from: number, to: number];
  /** Its turn, in radians, as if it went right. */
  angle?: number;
  /** Turns it further in each step. */
  spin?: number;
  /** Plays until it is stopped. */
  repeats?: boolean;
  /** Lets it tremble like a flame. A share of its size. */
  flicker?: number;
}

/** An effect that is running. */
export interface RunningAtlasEffect {
  /** Moves it. */
  move: (point: Point) => void;
  /** Ends it. Does nothing when it has ended by itself. */
  stop: () => void;
}

/** Plays the drawn effects from the sheets. */
export interface AtlasEffects {
  /** Starts an effect. */
  play: (options: AtlasEffectOptions) => RunningAtlasEffect;
  /** Moves all of them on by some steps, which may be a fraction. */
  update: (steps: number) => void;
}

interface Live {
  /** What shows it. */
  image: Phaser.GameObjects.Image;
  /** How it behaves. */
  options: AtlasEffectOptions;
  /** Steps since it started. */
  age: number;
  /** Whether something ended it. */
  isStopped: boolean;
}

const FLICKER_PACE = 0.75;

/**
 * Prepares the drawn effects.
 *
 * @param scene - The scene they belong to.
 * @returns The controls.
 */
export function createAtlasEffects(scene: Phaser.Scene): AtlasEffects {
  const spare: Phaser.GameObjects.Image[] = [];
  let live: Live[] = [];

  return {
    play: (options) => {
      const { drawings, point, layer, delay = 0 } = options;
      const image = spare.pop() ?? scene.add.image(0, 0, drawings[0]?.key ?? "");
      image.setPosition(point.x, point.y).setVisible(false);
      layer.add(image);
      const effect: Live = { image, options, age: -delay, isStopped: false };
      live.push(effect);
      return {
        move: ({ x, y }) => {
          // A picture that has ended may already belong to another effect.
          if (live.includes(effect)) image.setPosition(x, y);
        },
        stop: () => {
          effect.isStopped = true;
        },
      };
    },
    update: (steps) => {
      live = live.filter((effect) => {
        const { image, options, age, isStopped } = effect;
        const { drawings, life, size, alpha = [1, 0], angle = 0, spin = 0 } = options;
        const { facing, repeats = false, flicker = 0 } = options;
        effect.age += steps;
        if (age < 0 && !isStopped) return true;
        const progress = repeats ? (age % life) / life : age / life;
        const drawing = drawings[Math.floor(progress * drawings.length)];
        if (isStopped || !drawing) {
          image.setVisible(false);
          spare.push(image);
          return false;
        }
        const tremble = 1 + Math.sin(age * FLICKER_PACE) * flicker;
        const { key, name, frame } = drawing;
        showFrame(image, key, name, frame, mix(size[0], size[1], Math.sqrt(progress)) * tremble);
        image.scaleX *= facing;
        // Fades late, so that every drawing can be seen.
        image.setAlpha(mix(alpha[0], alpha[1], progress ** 3));
        image.setRotation((angle + spin * age) * facing).setVisible(true);
        return true;
      });
    },
  };
}
