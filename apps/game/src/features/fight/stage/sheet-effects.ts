import {
  EFFECTS,
  findCharacter,
  type EffectDefinition,
  type EffectId,
} from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import { STEPS_PER_SECOND } from "../engine/constants";
import type { HeroId } from "@/types/hero";

import { loadImage } from "./load-image";
import type { Point } from "./matrix";
import { recolor } from "./recolor";

/** The sheet of an effect, ready to be used. */
export interface EffectSheet {
  /** Its name, from {@link getKey}. */
  key: string;
  /** Which effect. */
  id: EffectId;
  /** The picture. */
  canvas: HTMLCanvasElement;
}

/** Where and how an effect is shown. */
export interface EffectOptions {
  /** Where it belongs. */
  point: Point;
  /** Its size. */
  scale: number;
  /** 1 for an attacker who looks right, -1 for left. */
  facing: 1 | -1;
  /** What to add it to. */
  layer: Phaser.GameObjects.Container;
}

/** An effect that is running. */
export interface RunningEffect {
  /** Moves it. */
  move: (point: Point) => void;
  /** Ends it. Does nothing when it has ended by itself. */
  stop: () => void;
}

/** Plays drawn effects, one picture after the other. */
export interface SheetEffects {
  /** Starts an effect in the colors of a hero. Repeating ones play until they are stopped. */
  play: (id: EffectId, heroId: HeroId, options: EffectOptions) => RunningEffect;
  /** Moves all of them on by some steps, which may be a fraction. */
  update: (steps: number) => void;
}

interface Live {
  /** The picture on the stage. */
  sprite: Phaser.GameObjects.Sprite;
  /** Which effect it shows. */
  id: EffectId;
  /** Steps since it started. */
  age: number;
  /** Whether something ended it. */
  isStopped: boolean;
}

/**
 * Names the sheet of an effect.
 *
 * @param id - The effect.
 * @param heroId - Whose effect it is.
 * @returns The name. Heroes share the sheets that take no colors.
 */
function getKey(id: EffectId, heroId: HeroId): string {
  return EFFECTS[id].isColored ? `effect:${heroId}:${id}` : `effect:${id}`;
}

/**
 * Loads the sheets of the effects in the colors of the heroes who fight.
 *
 * @param heroIds - The heroes.
 * @returns The sheets.
 */
export async function loadEffectSheets(heroIds: readonly HeroId[]): Promise<EffectSheet[]> {
  const ids = Object.keys(EFFECTS) as EffectId[];
  const sheets = await Promise.all(
    ids.map(async (id) => {
      const image = await loadImage(EFFECTS[id].url);
      return heroIds.flatMap((heroId): EffectSheet[] => {
        const character = findCharacter(heroId);
        if (!character) return [];
        return [{ key: getKey(id, heroId), id, canvas: recolor(image, EFFECTS[id].isColored ? character.colors : null) }];
      });
    }),
  );
  return [...new Map(sheets.flat().map((sheet) => [sheet.key, sheet])).values()];
}

/**
 * Prepares the drawn effects.
 *
 * @param scene - The scene they belong to.
 * @param sheets - The loaded sheets.
 * @returns The controls.
 */
export function createSheetEffects(
  scene: Phaser.Scene,
  sheets: readonly EffectSheet[],
): SheetEffects {
  for (const { key, id, canvas } of sheets) {
    const { frameWidth, frameHeight } = EFFECTS[id];
    const texture = scene.textures.addCanvas(key, canvas);
    if (texture) scene.textures.addSpriteSheet(key, texture, { frameWidth, frameHeight });
  }
  const spare: Phaser.GameObjects.Sprite[] = [];
  let live: Live[] = [];

  return {
    play: (id, heroId, { point, scale, facing, layer }) => {
      const { frameWidth, frameHeight, originX, originY } = EFFECTS[id];
      const sprite = spare.pop() ?? scene.add.sprite(0, 0, getKey(id, heroId));
      sprite
        .setTexture(getKey(id, heroId), 0)
        .setOrigin(originX / frameWidth, originY / frameHeight)
        .setPosition(point.x, point.y)
        // A negative width mirrors around the origin, so the origin stays the same.
        .setScale(scale * facing, scale)
        .setVisible(true);
      layer.add(sprite);
      const effect: Live = { sprite, id, age: 0, isStopped: false };
      live.push(effect);
      return {
        move: ({ x, y }) => {
          // A picture that has ended may already belong to another effect.
          if (live.includes(effect)) sprite.setPosition(x, y);
        },
        stop: () => {
          effect.isStopped = true;
        },
      };
    },
    update: (steps) => {
      live = live.filter((effect) => {
        const { fps, frameCount, loop }: EffectDefinition = EFFECTS[effect.id];
        const frame = Math.floor((effect.age / STEPS_PER_SECOND) * fps);
        effect.age += steps;
        if (!effect.isStopped && (loop || frame < frameCount)) {
          effect.sprite.setFrame(frame % frameCount);
          return true;
        }
        effect.sprite.setVisible(false);
        spare.push(effect.sprite);
        return false;
      });
    },
  };
}
