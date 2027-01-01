import type * as Phaser from "phaser";

import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter } from "../engine/types";

import { between, drawLightning, scatter } from "./effects";
import type { Point } from "./point";
import type { Sprites } from "./sprites";
import { STAGE_COLORS, THEMES } from "./themes";

/** How far a beam reaches. Longer than the arena is wide. */
const BEAM_LENGTH = 1700;
/** Sparks fly out of the hand once in this many steps. */
const SPARK_PAUSE = 2;

/** What a beam is drawn with. */
export interface BeamScene {
  /** For the sparks. */
  sprites: Sprites;
  /** For the light. Cleared before every picture. */
  graphics: Phaser.GameObjects.Graphics;
  /** Steps since the last picture. */
  steps: number;
  /** Steps since the fight started. */
  clock: number;
}

/**
 * Draws a beam from a hero's hand to the end of the arena.
 *
 * @param scene - See {@link BeamScene}.
 * @param fighter - The hero.
 * @param hand - Where it starts.
 * @param power - How wide it is, from 0 to 1.
 */
function drawBeam(scene: BeamScene, { heroId, facing }: Fighter, hand: Point, power: number): void {
  const { graphics, sprites, clock, steps } = scene;
  const { main, bright } = THEMES[heroId];
  const end = hand.x + facing * BEAM_LENGTH;
  const left = Math.min(hand.x, end);
  const layers = [
    [190, main, 0.35],
    [140, main, 0.9],
    [104, bright, 1],
    [62, STAGE_COLORS.white, 1],
  ] as const;
  for (const [size, color, alpha] of layers) {
    const height = size * power * between(0.9, 1.08);
    graphics.fillStyle(color, alpha);
    graphics.fillRect(left, hand.y - height / 2, BEAM_LENGTH, height);
    graphics.fillCircle(hand.x, hand.y, height * 0.68);
  }
  for (const offset of [-1, 1]) {
    drawLightning(graphics, {
      heroId,
      from: { x: hand.x, y: hand.y + offset * 40 * power },
      to: { x: end, y: hand.y + offset * 80 * power },
      width: 5,
      jitter: 34,
    });
  }
  if (Math.floor(clock / SPARK_PAUSE) !== Math.floor((clock - steps) / SPARK_PAUSE)) {
    const angle = facing === 1 ? 0 : Math.PI;
    scatter(sprites, heroId, hand, { count: 3, speed: 26, size: 0.9, angle, spread: 1.4 });
  }
}

/**
 * Shows the beam of a super move while it can hit. Only the storm style has one.
 * It is drawn by code, because it has to reach the end of any arena.
 *
 * @param scene - See {@link BeamScene}.
 * @param fighter - The fighter.
 * @param hand - Where their striking hand is.
 */
export function showBeam(scene: BeamScene, fighter: Fighter, hand: Point): void {
  const { heroId, moveId, mode, age } = fighter;
  if (mode !== "attack" || moveId !== "super" || HERO_KITS[heroId].style !== "storm") return;
  const { startup, active } = getMove(heroId, moveId);
  const shown = age - startup;
  if (shown < 0 || shown >= active) return;
  drawBeam(scene, fighter, hand, Math.min(1, shown / 5, (active - shown) / 8));
}
