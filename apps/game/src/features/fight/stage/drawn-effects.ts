import {
  EFFECT_HEIGHT,
  findCharacter,
  GUARD_PLACE,
  IMPACT_HEIGHT,
  IMPACTS,
  PROJECTILE,
  type Anchor,
  type EffectCue,
  type ImpactKind,
} from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import type { Fighter, Shot } from "../engine/types";
import type { HeroId, Side } from "@/types/hero";

import { FIGURE_SCALE, type ActorView } from "./actor";
import { WORLD } from "./camera";
import type { Point } from "./matrix";
import { isWave } from "./power-effects";
import type { Figure } from "./puppet";
import { createSheetEffects, type EffectSheet, type RunningEffect } from "./sheet-effects";

/** Height of a standing hero without measurements. */
const USUAL_HEIGHT = 330;
/** Hits show this far in front of the middle of the body. */
const NEAR_SIDE = 22;

/** Shows the effects of heroes who live in the shared package. */
export interface DrawnEffects {
  /**
   * Shows what belongs to the moment of a fighter's animation.
   *
   * @param fighter - The fighter.
   * @param view - What was just drawn.
   */
  show: (fighter: Fighter, view: ActorView) => void;
  /**
   * Shows a hit.
   *
   * @param attacker - Who attacks.
   * @param target - Who is hit.
   * @param kind - How it feels.
   */
  hit: (attacker: Fighter, target: Fighter, kind: ImpactKind) => void;
  /**
   * Shows a blow that was guarded.
   *
   * @param target - Who guards.
   */
  guard: (target: Fighter) => void;
  /**
   * Shows the shots on their way and removes those that have ended.
   *
   * @param shots - Every shot.
   */
  showShots: (shots: readonly Shot[]) => void;
  /** Moves everything on by some steps, which may be a fraction. */
  update: (steps: number) => void;
}

/** Where effects are added. */
export interface EffectLayers {
  /** In front of the fighters. */
  front: Phaser.GameObjects.Container;
  /** Behind the fighters. */
  back: Phaser.GameObjects.Container;
}

/** A repeating effect that sticks to a fighter. */
interface Bound {
  /** Why it is there. */
  cue: EffectCue;
  /** The animation it belongs to. */
  animation: ActorView["animation"];
  /** The effect. */
  effect: RunningEffect;
}

/**
 * Finds a hero's height on the stage.
 *
 * @param heroId - The hero.
 * @returns The height.
 */
function getHeight(heroId: HeroId): number {
  const character = findCharacter(heroId);
  return character ? character.height * FIGURE_SCALE : USUAL_HEIGHT;
}

/**
 * Finds the place of an anchor.
 *
 * @param anchor - The anchor.
 * @param figure - Where the fighter's hands and feet are.
 * @param x - Where the fighter is.
 * @returns The place on the stage.
 */
function getPlace(anchor: Anchor, { tips }: Figure, x: number): Point {
  switch (anchor) {
    case "backFist":
      return tips.backHand;
    case "ground":
      return { x, y: WORLD.ground };
    case "weapon":
      return tips.frontHand;
    case "underWeapon":
      return { x: tips.frontHand.x, y: WORLD.ground };
    default:
      return tips[anchor];
  }
}

/**
 * Prepares the drawn effects of a fight.
 *
 * @param scene - The scene.
 * @param layers - Where to add them.
 * @param sheets - The loaded sheets.
 * @returns The controls.
 */
export function createDrawnEffects(
  scene: Phaser.Scene,
  layers: EffectLayers,
  sheets: readonly EffectSheet[],
): DrawnEffects {
  const effects = createSheetEffects(scene, sheets);
  const bound: Record<Side, Bound[]> = { left: [], right: [] };
  const shown = new Map<number, RunningEffect>();
  /** Where a shot would leave the weapon or the fist of each side now. Null when nobody throws one. */
  const muzzles: Record<Side, number | null> = { left: null, right: null };
  const getScale = (heroId: HeroId) => getHeight(heroId) / EFFECT_HEIGHT;

  return {
    show: ({ side, heroId, facing, x }, view) => {
      const { animation, events } = view;
      const has = (type: EffectCue["until"]) => events.some((event) => event.type === type);
      bound[side] = bound[side].filter(({ cue, effect, animation: owner }) => {
        effect.move(getPlace(cue.at, view, x));
        if (owner === animation && !has(cue.until)) return true;
        effect.stop();
        return false;
      });
      const cues = animation ? findCharacter(heroId)?.cues[animation] : undefined;
      const release = cues?.find(({ on }) => on === "projectile_spawn");
      muzzles[side] = release ? getPlace(release.at, view, x).x : null;
      for (const cue of cues ?? []) {
        // After a very slow picture the end may be here together with the start.
        if (!has(cue.on) || (cue.until && has(cue.until))) continue;
        const effect = effects.play(cue.effect, heroId, {
          point: getPlace(cue.at, view, x),
          scale: cue.scale * getScale(heroId),
          facing,
          layer: cue.isBehind ? layers.back : layers.front,
        });
        if (cue.until) bound[side].push({ cue, animation, effect });
      }
    },
    hit: ({ heroId, facing }, target, kind) => {
      const { effect, scale } = IMPACTS[kind];
      const height = target.y + IMPACT_HEIGHT * getHeight(target.heroId);
      effects.play(effect, heroId, {
        point: { x: target.x - facing * NEAR_SIDE, y: WORLD.ground - height },
        scale: scale * getScale(heroId),
        facing,
        layer: layers.front,
      });
    },
    guard: ({ x, y, facing, isLow, heroId }) => {
      const { effect, scale } = IMPACTS.blocked;
      const size = getHeight(heroId);
      const height = y + size * (isLow ? GUARD_PLACE.crouching : GUARD_PLACE.standing);
      effects.play(effect, heroId, {
        point: { x: x + facing * GUARD_PLACE.ahead * size, y: WORLD.ground - height },
        scale: scale * getScale(heroId),
        facing,
        layer: layers.front,
      });
    },
    showShots: (shots) => {
      const alive = new Set(shots.map(({ id }) => id));
      for (const [id, effect] of shown) {
        if (alive.has(id)) continue;
        effect.stop();
        shown.delete(id);
      }
      for (const shot of shots) {
        const { id, side, heroId, x, facing, data } = shot;
        if (!findCharacter(heroId) || isWave(shot)) continue;
        const point = { x, y: WORLD.ground - data.altitude };
        const effect = shown.get(id);
        if (effect) {
          effect.move(point);
          continue;
        }
        // The rules start it close to the body. With a long weapon it would cover the fighter.
        const muzzle = muzzles[side];
        if (muzzle !== null && (x - muzzle) * facing < 0) continue;
        const scale = PROJECTILE.scale * getScale(heroId);
        shown.set(id, effects.play(PROJECTILE.effect, heroId, { point, scale, facing, layer: layers.front }));
      }
    },
    update: effects.update,
  };
}
