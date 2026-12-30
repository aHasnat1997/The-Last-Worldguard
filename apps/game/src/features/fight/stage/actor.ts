import {
  findCharacter,
  FIRE,
  type AnimationEvent,
  type AnimationName,
} from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter, MoveId, Weight } from "../engine/types";
import type { Side } from "@/types/hero";

import { createAnimator, FROZEN_SPEED, type Blow } from "./animator";
import { createFlesh, type Flesh } from "./flesh";
import type { Point } from "./matrix";
import type { Moment } from "./moment";
import { createPuppet, type Figure, type Tip } from "./puppet";
import { createCastShadow } from "./shadow";
import { createSmear } from "./smear";
import type { Art, Joint, RigArt } from "./rig-loader";
import { WORLD } from "./camera";
import { STAGE_COLORS, THEMES } from "./themes";

/** A strike leaves a crescent until this many steps after its impact. */
const STRIKE_END = 2;
/** Pixels on the stage per unit of the drawing. */
export const FIGURE_SCALE = 0.28;
const FILL_TINT = 1;
const NORMAL_TINT = 0;
const FLASH_STEPS = 3;
/** Share of a turn to the other side made in each step. */
const TURN_PACE = 0.3;
/** A body seen from the front is narrower than from the side, but never flat like paper. */
const FRONT_WIDTH = 0.62;
/** How far the shoulders turn away in the middle of a turn, in radians. */
const TURN_TWIST = 0.85;
/** Bodies stretch this much for each pixel of falling or rising speed. */
const STRETCH = 0.002;
const MAX_STRETCH = 0.05;
/** A landing squashes the body to this height for a moment. */
const LANDING_HEIGHT = 0.95;
/** Moving further than this in one picture is a new start, not a movement. */
const JUMP_CUT = 150;
const KICKS: ReadonlySet<MoveId> = new Set([
  "lightKick",
  "heavyKick",
  "lowKick",
  "sweep",
  "airKick",
]);

/** What one picture of a fighter shows. */
export interface ActorView extends Figure {
  /** The animation that is playing, or null when the body only follows springs. */
  animation: AnimationName | null;
  /** Moments of the animation that were reached since the last picture. */
  events: readonly AnimationEvent[];
}

/** A fighter on the stage. */
export interface Actor {
  /** The fighter's shadow on the ground. */
  shadow: Phaser.GameObjects.Container;
  /** Holds the fighter's pictures. */
  container: Phaser.GameObjects.Container;
  /** Remembers the position before a step. */
  remember: (fighter: Fighter) => void;
  /** Flashes white and reacts to the blow. */
  hit: (blow: Blow) => void;
  /** Gives in to a blow that was guarded. */
  brace: (blow: Blow) => void;
  /** Shows the fighter as they are now. */
  update: (fighter: Fighter, moment: Moment) => ActorView;
  /** Holds an animation still for some seconds. The fight goes on. */
  hold: (seconds: number) => void;
  /** Gives in at the knees. 1 is the landing of a normal jump. */
  land: (force: number) => void;
  /** Draws the crescent behind a fast hand or foot. */
  drawSmear: (graphics: Phaser.GameObjects.Graphics, fighter: Fighter) => void;
}

/**
 * Lists every picture of a drawing.
 *
 * @param pieces - The pieces.
 * @returns The pictures.
 */
function listArt(pieces: readonly (Art | Joint)[]): Art[] {
  return pieces.flatMap((piece) => ("canvas" in piece ? [piece] : listArt(piece.children)));
}

/**
 * Finds the hand or foot that leaves a streak.
 *
 * @param fighter - The fighter.
 * @returns The body part, or null when nothing moves fast enough.
 */
function getTrailTip({ mode, moveId, heroId, age }: Fighter): Tip | null {
  if (mode !== "attack" || !moveId) return null;
  const { startup, active } = getMove(heroId, moveId);
  const isFast = age >= startup * 0.45 && age <= startup + Math.min(active, 2);
  if (!isFast) return null;
  const { style, glides } = HERO_KITS[heroId];
  const isFlyingKick = moveId === "rush" && style !== "storm";
  return !glides && (KICKS.has(moveId) || isFlyingKick) ? "frontFoot" : "frontHand";
}

/**
 * Puts a hero on the stage.
 *
 * @param scene - The scene.
 * @param rig - The hero's drawing, taken apart.
 * @param side - Which fighter it is. Keeps the names of the pictures apart.
 * @param shadowColor - The color of the ground in shadow.
 * @returns The fighter on the stage.
 */
export function createActor(scene: Phaser.Scene, rig: RigArt, side: Side, shadowColor: () => number): Actor {
  const container = scene.add.container();
  const { root: shadow, body: shadowBody } = createCastShadow(scene);
  const { pelvis, ground } = rig.spec;
  const flesh = new Map<Art, Flesh>();
  for (const [index, art] of listArt(rig.joints).entries()) {
    const part = createFlesh(scene, `${side}-${String(index)}`, art);
    flesh.set(art, part);
    for (const mesh of [part.body, part.dark]) {
      mesh.setPosition(-pelvis.x * FIGURE_SCALE, -ground * FIGURE_SCALE).setScale(FIGURE_SCALE);
    }
    part.dark.setTintMode(FILL_TINT);
    container.add(part.body);
    shadowBody.add(part.dark);
  }
  const puppet = createPuppet(rig);
  const animator = createAnimator(rig.animations);
  const smear = createSmear();
  let before: Point = { x: 0, y: 0 };
  /** Where the hero was in the last picture. */
  let last: Point | null = null;
  let turn = side === "left" ? 1 : -1;
  let flashLeft = 0;
  let height = 1;
  let lastWeight: Weight = "light";
  /** Steps in which an animated strike still leaves a crescent. */
  let strikeLeft = 0;
  let smearColors = FIRE;

  return {
    shadow,
    container,
    remember: ({ x, y }) => {
      before = { x, y };
    },
    hit: (blow) => {
      flashLeft = FLASH_STEPS;
      animator.hit(blow);
    },
    brace: animator.hit,
    hold: animator.hold,
    land: (force) => {
      height = LANDING_HEIGHT;
      animator.land(force);
    },
    update: (fighter, moment) => {
      const { clock, steps, ahead } = moment;
      const { facing, mode, freeze } = fighter;
      flashLeft = Math.max(0, flashLeft - steps);
      turn += (facing - turn) * (1 - (1 - TURN_PACE) ** steps);
      const isFrozen = freeze > 0;
      const isStruck = isFrozen && (mode === "hurt" || mode === "launched" || mode === "guard");
      const jolt = isStruck ? Math.sin(clock * 2.6) * Math.min(6, freeze) : 0;
      const place = {
        x: before.x + (fighter.x - before.x) * ahead,
        y: before.y + (fighter.y - before.y) * ahead,
      };
      if (last && Math.hypot(place.x - last.x, place.y - last.y) > JUMP_CUT) {
        for (const part of flesh.values()) part.rest();
        last = null;
      }
      const from = last ?? place;
      last = place;
      const moved = {
        x: ((place.x - from.x) * facing) / FIGURE_SCALE,
        y: (from.y - place.y) / FIGURE_SCALE,
      };
      const passed = isFrozen ? steps * FROZEN_SPEED : steps;
      const { pose, animation, events } = animator.update(fighter, moment, moved.x);
      // Halfway through a turn the hero looks at the viewer.
      const sideways = Math.abs(turn);
      pose.turn.chest -= (1 - sideways) * TURN_TWIST;
      pose.turn.hips -= (1 - sideways) * TURN_TWIST;

      const floor = ground + place.y / FIGURE_SCALE;
      const { pieces, tips } = puppet(pose, floor);
      const isFlashing = flashLeft > 0;
      const dark = shadowColor();
      for (const piece of pieces) {
        const part = flesh.get(piece.art);
        if (!part) continue;
        part.update(piece, { steps: passed, moved, clock, floor });
        part.body.setTintMode(isFlashing ? FILL_TINT : NORMAL_TINT);
        part.dark.setTint(dark);
      }
      const speed = isFrozen ? 0 : Math.abs(fighter.vy);
      const goal = 1 + Math.min(MAX_STRETCH, speed * STRETCH);
      height += (goal - height) * (1 - 0.78 ** steps);
      const width = FRONT_WIDTH + (1 - FRONT_WIDTH) * sideways;
      const scale = { x: (Math.sign(turn) * width) / height, y: height };
      const x = place.x + jolt;
      const feet = WORLD.ground - place.y;
      container.setPosition(x, feet).setScale(scale.x, scale.y);
      shadow.setPosition(x, WORLD.ground);
      shadowBody.setPosition(0, -place.y).setScale(scale.x, scale.y);
      const toStage = (point: Point) => ({
        x: x + (point.x - pelvis.x) * FIGURE_SCALE * scale.x,
        y: feet + (point.y - ground) * FIGURE_SCALE * scale.y,
      });
      const stageTips = {
        frontHand: toStage(tips.frontHand),
        frontFist: toStage(tips.frontFist),
        backHand: toStage(tips.backHand),
        frontFoot: toStage(tips.frontFoot),
        backFoot: toStage(tips.backFoot),
        chest: toStage(tips.chest),
      };
      for (const { type } of events) {
        if (type === "attack_start") strikeLeft = Infinity;
        // Whatever moves after the impact is only the weight of the body.
        if (type === "impact") strikeLeft = STRIKE_END;
      }
      const character = findCharacter(fighter.heroId);
      if (!animation || !character?.trails.has(animation)) strikeLeft = 0;
      const animatedTip = strikeLeft > 0 ? "frontHand" : null;
      strikeLeft -= steps;
      const tip = animation ? animatedTip : getTrailTip(fighter);
      // An animated crescent fades while a hit freezes the fighter, so it never hides them.
      if (!isFrozen || animation) {
        smear.update(tip && stageTips[tip], stageTips.chest, steps);
      }
      if (tip) {
        const { smear: belly } = THEMES[fighter.heroId];
        smearColors = character?.colors ?? [STAGE_COLORS.ink, belly, STAGE_COLORS.white];
      }
      return { tips: stageTips, animation, events };
    },
    drawSmear: (graphics, { heroId, moveId }) => {
      if (moveId) lastWeight = getMove(heroId, moveId).weight;
      smear.draw(graphics, smearColors, lastWeight);
    },
  };
}
