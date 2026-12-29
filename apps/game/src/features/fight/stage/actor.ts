import type * as Phaser from "phaser";

import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter, MoveId, Weight } from "../engine/types";
import type { Side } from "@/types/hero";

import { createAnimator } from "./animator";
import { transform, type Point } from "./matrix";
import { createPuppet, type Figure, type Tip } from "./puppet";
import { createCastShadow } from "./shadow";
import { createSmear } from "./smear";
import { TEXTURE_SCALE, type Art, type Joint, type RigArt } from "./rig-loader";
import { WORLD } from "./camera";

/** Pixels on the stage per unit of the drawing. */
const FIGURE_SCALE = 0.28;
const FILL_TINT = 1;
const NORMAL_TINT = 0;
const FLASH_STEPS = 3;
/** Quick turns look like a sheet of paper turning, which suits the drawings. */
const TURN_PACE = 0.4;
/** Bodies stretch this much for each pixel of falling or rising speed. */
const STRETCH = 0.0055;
const MAX_STRETCH = 0.14;
const KICKS: ReadonlySet<MoveId> = new Set([
  "lightKick",
  "heavyKick",
  "lowKick",
  "sweep",
  "airKick",
]);

/** What the stage knows about the moment. */
export interface Moment {
  /** Steps since the fight started. */
  clock: number;
  /** Steps since the last picture. May be a fraction. */
  steps: number;
  /** Share of the next step that has already passed, for smooth movement. */
  ahead: number;
}

/** A fighter on the stage. */
export interface Actor {
  /** The fighter's shadow on the ground. */
  shadow: Phaser.GameObjects.Container;
  /** Holds the fighter's pictures. */
  container: Phaser.GameObjects.Container;
  /** Remembers the position before a step. */
  remember: (fighter: Fighter) => void;
  /** Flashes white, when hit. */
  flash: () => void;
  /** Shows the fighter as they are now. */
  update: (fighter: Fighter, moment: Moment) => Figure;
  /** Squashes the body for a moment, as when landing. 1 is the normal height. */
  squash: (height: number) => void;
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
  const images = new Map<Art, readonly [Phaser.GameObjects.Image, Phaser.GameObjects.Image]>();
  for (const [index, art] of listArt(rig.joints).entries()) {
    const key = `${side}-${String(index)}`;
    scene.textures.addCanvas(key, art.canvas);
    const image = scene.add.image(0, 0, key).setOrigin(0, 0);
    const dark = scene.add.image(0, 0, key).setOrigin(0, 0).setTintMode(FILL_TINT);
    images.set(art, [image, dark]);
    container.add(image);
    shadowBody.add(dark);
  }
  const puppet = createPuppet(rig);
  const animator = createAnimator();
  const smear = createSmear();
  const { pelvis, ground } = rig.spec;
  let before: Point = { x: 0, y: 0 };
  let turn = side === "left" ? 1 : -1;
  let flashLeft = 0;
  let height = 1;
  let lastWeight: Weight = "light";

  const show = (pieces: Figure["pieces"]) => {
    const isFlashing = flashLeft > 0;
    for (const { art, matrix } of pieces) {
      const { a, b, c, d, e, f } = matrix;
      const scaleX = Math.hypot(a, b) || Number.EPSILON;
      const scaleY = (a * d - b * c) / scaleX;
      const pair = images.get(art);
      if (!pair) continue;
      for (const image of pair) {
        image
          .setPosition(a * art.left + c * art.top + e, b * art.left + d * art.top + f)
          .setRotation(Math.atan2(b, a))
          .setScale(scaleX / TEXTURE_SCALE, scaleY / TEXTURE_SCALE);
      }
      pair[0].setTintMode(isFlashing ? FILL_TINT : NORMAL_TINT);
      pair[1].setTint(shadowColor());
    }
  };

  return {
    shadow,
    container,
    remember: ({ x, y }) => {
      before = { x, y };
    },
    flash: () => {
      flashLeft = FLASH_STEPS;
    },
    squash: (value) => {
      height = value;
    },
    update: (fighter, { clock, steps, ahead }) => {
      const { facing, mode, freeze } = fighter;
      flashLeft = Math.max(0, flashLeft - steps);
      turn += (facing - turn) * (1 - (1 - TURN_PACE) ** steps);
      const isFrozen = freeze > 0;
      const isStruck = isFrozen && (mode === "hurt" || mode === "launched" || mode === "guard");
      const jolt = isStruck ? Math.sin(clock * 2.6) * Math.min(6, freeze) : 0;
      const x = before.x + (fighter.x - before.x) * ahead + jolt;
      const y = before.y + (fighter.y - before.y) * ahead;
      const pose = animator.update(fighter, clock, isFrozen ? steps * 0.25 : steps);

      const place = transform(
        -pelvis.x * FIGURE_SCALE,
        -ground * FIGURE_SCALE,
        0,
        FIGURE_SCALE,
        FIGURE_SCALE,
      );
      const { pieces, tips } = puppet(pose, place);
      show(pieces);
      const speed = isFrozen ? 0 : Math.abs(fighter.vy);
      const goal = 1 + Math.min(MAX_STRETCH, speed * STRETCH);
      height += (goal - height) * (1 - 0.78 ** steps);
      // Mirrored as a whole: a single rotated limb cannot be made narrower.
      const scale = { x: turn / height, y: height };
      const feet = WORLD.ground - y;
      container.setPosition(x, feet).setScale(scale.x, scale.y);
      shadow.setPosition(x, WORLD.ground);
      shadowBody.setPosition(0, -y).setScale(scale.x, scale.y);
      const toStage = (point: Point) => ({ x: x + point.x * scale.x, y: feet + point.y * scale.y });
      const figure = {
        pieces,
        tips: {
          frontHand: toStage(tips.frontHand),
          backHand: toStage(tips.backHand),
          frontFoot: toStage(tips.frontFoot),
          backFoot: toStage(tips.backFoot),
          chest: toStage(tips.chest),
        },
      };
      const tip = getTrailTip(fighter);
      if (!isFrozen) smear.update(tip ? figure.tips[tip] : null, figure.tips.chest, steps);
      return figure;
    },
    drawSmear: (graphics, { heroId, moveId }) => {
      if (moveId) lastWeight = getMove(heroId, moveId).weight;
      smear.draw(graphics, heroId, lastWeight);
    },
  };
}
