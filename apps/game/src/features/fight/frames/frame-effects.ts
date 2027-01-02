import { DRAWN_HEROES, SHARED_EFFECTS } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter, Mode, MoveId, Shot } from "../engine/types";
import type { Side } from "@/types/hero";

import { WORLD } from "../stage/camera";
import type { ImpactKind } from "../stage/impact-feel";
import { smoothstep } from "../stage/numbers";
import type { Point } from "../stage/point";
import {
  createAtlasEffects,
  type AtlasEffectOptions,
  type EffectFrame,
  type RunningAtlasEffect,
} from "./atlas-effects";
import { getHeight, own, series, shared } from "./effect-drawings";
import { addAtlas, type FrameArt } from "./frame-loader";

/** Hits show this far in front of the middle of the body. */
const NEAR_SIDE = 34;
/** Hits show at this share of the victim's height. */
const IMPACT_HEIGHT = 0.598;
/** Guarded blows show in front of the raised arms, as shares of the height. */
const GUARD_PLACE = { ahead: 0.2, standing: 0.68, crouching: 0.48 } as const;

/** Shows the effects from the heroes' sheets. */
export interface FrameEffects {
  /**
   * Shows what belongs to the moment of a fighter's movement.
   *
   * @param fighter - The fighter.
   * @param hand - Where their striking hand is.
   */
  show: (fighter: Fighter, hand: Point) => void;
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

/** What a fighter did in the last picture, to notice what is new. */
interface Seen {
  /** What they were doing. */
  mode: Mode;
  /** Their attack. */
  moveId: MoveId | null;
  /** Steps spent on it. */
  age: number;
}

/** A shot on its way. */
interface Flight {
  /** What shows it. */
  effect: RunningAtlasEffect;
  /** How far above its true path it left the hand. */
  lift: number;
}

/** The drawing of the throw already has the shot in the hand. It flies on its own after these steps. */
const RELEASE_STEPS = 6;
/** A movement that has started again is at most this old in the next picture. */
const RESTART_STEPS = 4;
/** Where the ground opens in front of an ice hero, how big, and after how many steps. */
const FANGS = [
  { distance: 105, size: 0.75, delay: 0 },
  { distance: 200, size: 0.95, delay: 3 },
  { distance: 300, size: 1.15, delay: 6 },
] as const;
/** A wave opens the ground again after this many pixels. */
const WAVE_GAP = 85;
/** The size of a wave. Every second eruption is lower. */
const WAVE_SIZES = [1.25, 0.95] as const;
/** Steps in which a shot sinks from the hand to the height where it hits. */
const SINK_STEPS = 12;

/**
 * Tells whether a shot runs along the ground as a wave instead of flying.
 *
 * @param shot - The shot.
 * @returns Whether it is a wave.
 */
function isWave({ heroId, moveId }: Shot): boolean {
  return moveId === "super" && HERO_KITS[heroId].style === "ice";
}

/**
 * Prepares the effects of both fighters.
 *
 * @param scene - The scene.
 * @param layers - Where to add them.
 * @param arts - The sheets of both heroes.
 * @returns The controls.
 */
export function createFrameEffects(
  scene: Phaser.Scene,
  layers: EffectLayers,
  arts: readonly FrameArt[],
): FrameEffects {
  for (const { hero, effects, shared } of arts) {
    addAtlas(scene, `own:${hero.id}`, effects, hero.effects.frames);
    addAtlas(scene, `shared:${hero.id}`, shared, SHARED_EFFECTS.frames);
  }
  const player = createAtlasEffects(scene);
  const seen: Partial<Record<Side, Seen>> = {};
  const charges: Record<Side, RunningAtlasEffect | null> = { left: null, right: null };
  const hands: Partial<Record<Side, Point>> = {};
  const flying = new Map<number, Flight>();
  /** Where each wave last opened the ground, and how often it has. */
  const waves = new Map<number, { x: number; count: number }>();

  /**
   * Starts an effect in front of the fighters, unless the options differ.
   *
   * @param fighter - Whose effect it is.
   * @param drawings - Its drawings.
   * @param options - Everything that is special about it.
   * @returns The effect.
   */
  const play = (
    { x, facing }: Fighter,
    drawings: readonly EffectFrame[],
    options: Pick<AtlasEffectOptions, "life" | "size"> & Partial<AtlasEffectOptions>,
  ) => player.play({ drawings, facing, layer: layers.front, point: { x, y: WORLD.ground }, ...options });

  /**
   * Shows what belongs to the start of an attack.
   *
   * @param fighter - The attacker.
   * @param hand - The striking hand.
   */
  const showWindup = (fighter: Fighter, hand: Point) => {
    const { heroId, moveId, side, facing, x } = fighter;
    if (moveId === "super") {
      const point = { x, y: WORLD.ground - getHeight(heroId) / 2 };
      const place = DRAWN_HEROES[heroId].ring === "halo" ? { point } : {};
      play(fighter, [own(heroId, "ring")], { ...place, life: 46, size: [0.4, 1.35], layer: layers.back });
      play(fighter, [own(heroId, "aura")], {
        point,
        life: 52,
        size: [0.9, 1.7],
        spin: -0.02,
        layer: layers.back,
      });
    }
    if (moveId === "shot" || moveId === "super") {
      charges[side] = play(fighter, series(heroId, "charge"), {
        point: hand,
        life: 22,
        size: [0.55, 0.8],
        alpha: [1, 0.7],
        repeats: true,
      });
    }
    if (moveId === "rush") {
      const point = { x: x - facing * 70, y: WORLD.ground };
      play(fighter, [shared(heroId, "dust_dash")], { point, life: 20, size: [0.5, 0.9], alpha: [0.9, 0] });
    }
  };

  /**
   * Shows what belongs to the step in which an attack starts to hit.
   *
   * @param fighter - The attacker.
   * @param hand - The striking hand.
   */
  const showStrike = (fighter: Fighter, hand: Point) => {
    const { heroId, moveId, facing, x } = fighter;
    const { style } = HERO_KITS[heroId];
    const ahead = (distance: number) => ({ x: x + facing * distance, y: WORLD.ground });
    if (moveId === "rising" && style === "ice") {
      for (const { distance, size, delay } of FANGS) {
        const life = 34;
        play(fighter, [own(heroId, "eruption")], { point: ahead(distance), life, size: [size * 0.5, size], delay });
      }
    }
    if (moveId === "rising" && style !== "ice") {
      play(fighter, [own(heroId, "eruption")], { point: ahead(70), life: 34, size: [0.7, 1.35], layer: layers.back });
      play(fighter, series(heroId, "ground"), { point: ahead(20), life: 24, size: [0.7, 0.95], layer: layers.back });
    }
    if (moveId === "rush") {
      const point = { x: x - facing * 40, y: WORLD.ground - getHeight(heroId) * 0.45 };
      play(fighter, [own(heroId, "spirit")], { point, life: 26, size: [0.9, 1.35], layer: layers.back });
    }
    if (moveId === "super" && style !== "storm") {
      play(fighter, [own(heroId, "ultimate")], { point: ahead(190), life: 48, size: [1, 2.1], layer: layers.back });
      play(fighter, series(heroId, "ground"), { point: ahead(90), life: 28, size: [0.9, 1.3] });
    }
    if (moveId === "super" && style === "storm") {
      play(fighter, [own(heroId, "ultimate")], { life: 70, size: [1.1, 1.8], layer: layers.back });
      play(fighter, series(heroId, "heavy"), { point: hand, life: 18, size: [0.8, 1.2] });
    }
    if (moveId === "airSlam") {
      play(fighter, [own(heroId, "trail")], { point: hand, life: 12, size: [0.6, 0.9] });
    }
  };

  /**
   * Lets the ground open again and again where a wave runs.
   *
   * @param shot - The wave.
   */
  const showWave = ({ id, heroId, x, facing }: Shot) => {
    const { x: last, count } = waves.get(id) ?? { x: -Infinity, count: 0 };
    if (Math.abs(x - last) < WAVE_GAP) return;
    waves.set(id, { x, count: count + 1 });
    const size = WAVE_SIZES[count % WAVE_SIZES.length] ?? 1;
    player.play({
      drawings: [own(heroId, "eruption")],
      point: { x, y: WORLD.ground },
      facing,
      layer: layers.front,
      life: 30,
      size: [size * 0.5, size],
    });
  };

  return {
    show: (fighter, hand) => {
      const { side, heroId, mode, moveId, age, y, x } = fighter;
      hands[side] = hand;
      const last = seen[side];
      seen[side] = { mode, moveId, age };
      // A correction makes the same movement only a little younger. It did not start again.
      const hasRestarted = last !== undefined && age < last.age && age <= RESTART_STEPS;
      const isNew = last?.mode !== mode || last.moveId !== moveId || hasRestarted;
      charges[side]?.move(hand);
      const startup = mode === "attack" && moveId ? getMove(heroId, moveId).startup : Infinity;
      if (age >= startup || mode !== "attack" || isNew) {
        charges[side]?.stop();
        charges[side] = null;
      }
      if (mode === "attack" && isNew) showWindup(fighter, hand);
      if (age >= startup && (isNew || last.age < startup)) showStrike(fighter, hand);
      if (!isNew) return;
      const point = { x, y: WORLD.ground };
      if (mode === "down" && last) {
        play(fighter, [shared(heroId, "dust_land")], { point, life: 26, size: [0.6, 1.15], alpha: [0.9, 0] });
      }
      if (last?.mode === "jump" && y === 0 && mode !== "attack") {
        play(fighter, [shared(heroId, "dust_land")], { point, life: 18, size: [0.4, 0.75], alpha: [0.9, 0] });
      }
      if (mode === "dash") {
        play(fighter, [shared(heroId, "dust_dash")], { point, life: 18, size: [0.4, 0.75], alpha: [0.9, 0] });
      }
    },
    hit: (attacker, target, kind) => {
      const { heroId, facing } = attacker;
      const height = target.y + IMPACT_HEIGHT * getHeight(target.heroId);
      const point = { x: target.x - facing * NEAR_SIDE, y: WORLD.ground - height };
      const isPower = kind === "special" || kind === "ultimate";
      const isLight = kind === "light" || kind === "lightKick";
      if (isPower) {
        const size = kind === "ultimate" ? 1.6 : 1;
        play(attacker, [own(heroId, "impact")], { point, life: 22, size: [size * 0.6, size] });
        // What the power was made of still circles around the target.
        const aura = { point, life: 46, size: [0.4, 0.8], alpha: [0.6, 0], delay: 8, spin: 0.03 } as const;
        play(attacker, [own(heroId, "aura")], aura);
      }
      play(attacker, series(heroId, isLight ? "burst" : "heavy"), {
        point,
        life: isLight ? 13 : 19,
        size: isLight ? [0.35, 0.55] : [0.42, 0.7],
        angle: Math.random() - 0.5,
      });
    },
    guard: (target) => {
      const { heroId, x, y, facing, isLow } = target;
      const size = getHeight(heroId);
      const height = y + size * (isLow ? GUARD_PLACE.crouching : GUARD_PLACE.standing);
      const point = { x: x + facing * GUARD_PLACE.ahead * size, y: WORLD.ground - height };
      play(target, series(heroId, "guard"), { point, life: 14, size: [0.6, 0.8] });
    },
    showShots: (shots) => {
      const alive = new Set(shots.map(({ id }) => id));
      for (const [id, { effect }] of flying) {
        if (alive.has(id)) continue;
        effect.stop();
        flying.delete(id);
      }
      for (const id of waves.keys()) if (!alive.has(id)) waves.delete(id);
      for (const shot of shots) {
        const { id, side, heroId, x, facing, data, age } = shot;
        if (isWave(shot)) showWave(shot);
        if (isWave(shot) || age < RELEASE_STEPS) continue;
        const height = WORLD.ground - data.altitude;
        const flight = flying.get(id);
        if (flight) {
          const share = smoothstep(RELEASE_STEPS + SINK_STEPS, RELEASE_STEPS, age);
          flight.effect.move({ x, y: height - flight.lift * share });
          continue;
        }
        const lift = height - (hands[side]?.y ?? height);
        const effect = player.play({
          drawings: [own(heroId, "projectile")],
          point: { x, y: height - lift },
          facing,
          layer: layers.front,
          life: 30,
          size: [0.62, 0.62],
          alpha: [1, 1],
          angle: DRAWN_HEROES[heroId].projectileTilt,
          repeats: true,
          flicker: 0.05,
        });
        flying.set(id, { effect, lift });
      }
    },
    update: player.update,
  };
}
