import type { PoseName } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import { getMove } from "../engine/moves";
import type { Fighter, Weight } from "../engine/types";
import type { Side } from "@/types/hero";

import { WORLD } from "../stage/camera";
import { clamp } from "../stage/numbers";
import type { Point } from "../stage/point";
import { createCastShadow } from "../stage/shadow";
import { createAfterimages } from "./afterimages";
import { createBodySpring } from "./body-spring";
import { addAtlas, showFrame, type FrameArt } from "./frame-loader";
import { pickPose } from "./pick-pose";

const FILL_TINT = 1;
const FLASH_STEPS = 4;
/** The drawing still shows through the flash of a hit. */
const FLASH_OPACITY = 0.6;
/** The last drawing fades over the new one for this long, so that a change is not a jump. */
const FADE_STEPS = 4;
const FADE_OPACITY = 0.55;
/** Share of a turn to the other side made in each step. */
const TURN_PACE = 0.38;
/** A drawing is never narrower than this in the middle of a turn. */
const TURN_WIDTH = 0.55;
/** Bodies stretch this much for each pixel of falling or rising speed. */
const STRETCH = 0.0032;
const MAX_STRETCH = 0.08;
/** How hard a landing presses the body together. */
const LANDING_PRESS = -0.05;
/** How hard a strike throws the body forwards, and lets it stretch. */
const STRIKE = { reach: 7, stretch: 0.012 } as const;
/** How hard a blow of force 1 bends the body back, in radians per step. */
const BLOW_LEAN = 0.022;
/** Leaning into a movement, in radians for each pixel per step. */
const RUN_LEAN = 0.007;
const MAX_LEAN = 0.09;
const BREATH = { pace: 0.055, size: 0.011 } as const;
/** The light in the hero's body swells with every second breath. */
const GLOW = { pace: 0.0275, opacity: 0.85 } as const;
/** How high the body rises in the middle of a step, and how often. */
const STRIDE = { height: 5, length: 92 } as const;
const STEPS_PER_SECOND = 60;
/** A body on the ground is this much flatter than a standing one. */
const LYING_HEIGHT = 0.3;

/** What the stage knows about the moment. */
export interface Moment {
  /** Steps since the fight started. */
  clock: number;
  /** Steps since the last picture. May be a fraction. */
  steps: number;
  /** Share of the next step that has already passed, for smooth movement. */
  ahead: number;
  /** Steps in which everything else has stood still for this fighter's super move, or 0. */
  alone: number;
  /** Whether the fighter has lost the round. */
  isBeaten: boolean;
  /** Steps since the round was announced, or null once it has begun. */
  intro: number | null;
  /** How far from their place to show the fighter, for hiding corrections. */
  slip: Point;
}


/** Cooler light on the second of two equal heroes, so that players know who they are. */
const TWIN_TINT = 0x8fa6ff;
/** A fighter on the stage. */
export interface Actor {
  /** Holds the fighter's pictures. */
  container: Phaser.GameObjects.Container;
  /** Remembers the position before a step. */
  remember: (fighter: Fighter) => void;
  /** Flashes white and bends back. A light blow has a force of 1. */
  hit: (weight: Weight, force: number) => void;
  /** Gives in to a blow that was guarded. */
  brace: (force: number) => void;
  /** Shows the fighter as they are now. Returns the place of their striking hand. */
  update: (fighter: Fighter, moment: Moment) => Point;
  /** Trembles for some seconds. The fight goes on. */
  hold: (seconds: number) => void;
  /** Gives in at the knees. 1 is the landing of a normal jump. */
  land: (force: number) => void;
}

/**
 * Tells whether a fighter is so fast that they leave copies behind.
 *
 * @param fighter - The fighter.
 * @returns Whether they do.
 */
function isRushing({ mode, moveId, heroId, age }: Fighter): boolean {
  if (mode === "dash" || mode === "backdash") return true;
  if (mode !== "attack" || !moveId) return false;
  const { travel, rank } = getMove(heroId, moveId);
  return rank >= 3 && travel !== undefined && age >= travel.from && age < travel.to;
}

/**
 * Puts a hero on the stage. Each moment shows a whole
 * drawing. Fading, leaning, stretching and copies fill the time between them.
 *
 * @param scene - The scene.
 * @param art - The hero's sheets.
 * @param who - Which fighter it is.
 * @param who.side - Their side.
 * @param who.isTwin - Whether both players have this hero. The right one is then tinted.
 * @param shadowColor - The color of the ground in shadow.
 * @param isCalm - Whether the player asked for less motion.
 * @returns The fighter on the stage.
 */
export function createFrameActor(
  scene: Phaser.Scene,
  art: FrameArt,
  { side, isTwin }: { side: Side; isTwin: boolean },
  shadowColor: () => number,
  isCalm: boolean,
): Actor {
  const { hero } = art;
  const { frames } = hero.poses;
  const key = `poses:${hero.id}`;
  addAtlas(scene, key, art.poses, frames, art.posesZoom);
  const { root: shadow, body: shadowBody } = createCastShadow(scene);
  const copies = createAfterimages(scene, key, art);
  const [body, glow, old, flash, dark] = [0, 1, 2, 3, 4].map(() => scene.add.image(0, 0, key)) as [
    Phaser.GameObjects.Image,
    Phaser.GameObjects.Image,
    Phaser.GameObjects.Image,
    Phaser.GameObjects.Image,
    Phaser.GameObjects.Image,
  ];
  const container = scene.add.container(0, 0, [body, glow, old, flash]);
  if (isTwin && side === "right") for (const image of [body, old]) image.setTint(TWIN_TINT);
  flash.setTintMode(FILL_TINT);
  dark.setTintMode(FILL_TINT);
  shadowBody.add(dark);

  const lean = createBodySpring();
  const press = createBodySpring();
  const reach = createBodySpring();
  let before: Point = { x: 0, y: 0 };
  let pose: PoseName = "idle";
  let walked = 0;
  let turn = side === "left" ? 1 : -1;
  let flashLeft = 0;
  let fadeLeft = 0;
  let shakeLeft = 0;
  let sinceLanding = Infinity;
  let blow: Weight = "light";

  const draw = (name: PoseName, ...images: Phaser.GameObjects.Image[]) => {
    for (const image of images) showFrame(image, key, name, frames[name], hero.size);
  };
  const change = (next: PoseName) => {
    if (next === pose) return;
    draw(pose, old);
    fadeLeft = FADE_STEPS;
    pose = next;
    draw(pose, body, flash, dark);
  };
  draw("idle_glow", glow);
  draw(pose, body, flash, dark, old);

  return {
    container,
    remember: ({ x, y }) => {
      before = { x, y };
    },
    hit: (weight, force) => {
      flashLeft = FLASH_STEPS;
      blow = weight;
      lean.push(-BLOW_LEAN * force);
    },
    brace: (force) => {
      lean.push(-BLOW_LEAN * force);
    },
    // The rules already stop both fighters. The drawing only has to tremble.
    hold: (seconds) => {
      shakeLeft = Math.max(shakeLeft, seconds * STEPS_PER_SECOND);
    },
    land: (force) => {
      sinceLanding = 0;
      press.push(LANDING_PRESS * Math.min(force, 2));
    },
    update: (fighter, moment) => {
      const { clock, steps, ahead, alone, isBeaten, intro, slip } = moment;
      const { heroId, facing, mode, moveId, freeze, vx, vy } = fighter;
      const isFrozen = freeze > 0;
      const isStruck = mode === "hurt" || mode === "launched" || mode === "guard";
      const place = {
        x: before.x + (fighter.x - before.x) * ahead + slip.x,
        y: Math.max(0, before.y + (fighter.y - before.y) * ahead + slip.y),
      };
      const isWalking = mode === "walk" || mode === "retreat";
      walked = isWalking ? walked + Math.abs(vx) * steps : 0;
      flashLeft = Math.max(0, flashLeft - steps);
      fadeLeft = Math.max(0, fadeLeft - steps);
      shakeLeft = Math.max(0, shakeLeft - steps);
      sinceLanding += steps;
      turn += (facing - turn) * (1 - (1 - TURN_PACE) ** steps);

      const next = pickPose(fighter, { walked, sinceLanding, blow, alone, isBeaten, intro });
      const isStrike =
        next !== pose &&
        mode === "attack" &&
        moveId !== null &&
        fighter.age >= getMove(heroId, moveId).startup;
      change(next);
      if (isStrike) {
        reach.push(STRIKE.reach);
        press.push(STRIKE.stretch);
        // A strike must be sharp at once. Everything else may flow.
        fadeLeft = 0;
      }

      const pace = isFrozen ? 0 : vx * facing;
      const goal = isWalking || mode === "dash" ? clamp(pace * RUN_LEAN, -MAX_LEAN, MAX_LEAN) : 0;
      const tilt = lean.update(steps, goal) * facing;
      const isIdle = mode === "stand" && pose === "idle";
      const breath = isIdle ? Math.sin(clock * BREATH.pace) * BREATH.size : 0;
      const speed = isFrozen ? 0 : Math.min(MAX_STRETCH, Math.abs(vy) * STRETCH);
      const height = 1 + press.update(steps, speed) + breath;
      const width = (TURN_WIDTH + (1 - TURN_WIDTH) * Math.abs(turn)) / height;
      const scaleX = Math.sign(turn) * width;
      const tremble = isStruck && (isFrozen || shakeLeft > 0) && !isCalm;
      const jolt = tremble ? Math.sin(clock * 2.6) * Math.min(6, Math.max(freeze, shakeLeft)) : 0;
      const x = place.x + jolt + reach.update(steps) * facing;
      const bob = isWalking ? Math.abs(Math.sin((walked / STRIDE.length) * Math.PI)) * STRIDE.height : 0;
      const feet = WORLD.ground - place.y - bob;

      container.setPosition(x, feet).setScale(scaleX, height).setRotation(tilt);
      shadow.setPosition(x, WORLD.ground);
      shadowBody.setPosition(0, -place.y).setScale(scaleX, height).setRotation(tilt);
      flash.setVisible(flashLeft > 0).setAlpha((flashLeft / FLASH_STEPS) * FLASH_OPACITY);
      dark.setTint(shadowColor());
      old.setVisible(fadeLeft > 0 && !isFrozen).setAlpha((fadeLeft / FADE_STEPS) * FADE_OPACITY);
      glow.setVisible(isIdle).setAlpha(Math.sin(clock * GLOW.pace) ** 2 * GLOW.opacity);
      copies.update(steps);
      if (isRushing(fighter) && steps > 0 && !isCalm) copies.leave(pose, { x, y: feet }, facing);

      const flat = mode === "down" ? LYING_HEIGHT : 1;
      const { x: forwards, y: up } = hero.hand.at[pose] ?? hero.hand;
      return { x: x + forwards * hero.size * facing, y: feet - up * hero.size * flat };
    },
  };
}
