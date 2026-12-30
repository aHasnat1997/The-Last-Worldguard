import { HERO_KITS } from "../engine/hero-kits";
import { getMove } from "../engine/moves";
import type { Fighter, Shot } from "../engine/types";
import type { HeroId } from "@/types/hero";

import { between, drawLightning, scatter } from "./effects";
import type { Point } from "./matrix";
import type { Figure } from "./puppet";
import { showSwirl } from "./impacts";
import { isTime, type PowerScene } from "./power-scene";
import type { Sprites } from "./sprites";
import { PARTICLES, STAGE_COLORS, THEMES } from "./themes";

const HALF_TURN = Math.PI;
const UP = -Math.PI / 2;
/** How far a beam reaches. Longer than the arena is wide. */
const BEAM_LENGTH = 1700;

/**
 * Pulls rings and particles into a hand before a big attack.
 *
 * @param scene - The scene.
 * @param fighter - Who is charging.
 * @param point - The hand.
 */
function gatherPower(scene: PowerScene, { heroId }: Fighter, point: Point): void {
  const { sprites } = scene;
  const { main, core } = THEMES[heroId];
  if (isTime(scene, 9)) {
    sprites.add({
      key: "ring",
      ...point,
      life: 16,
      size: [1.5, 0.1],
      alpha: [0.2, 1],
      tint: isTime(scene, 18) ? core : main,
      glows: true,
    });
  }
  if (!isTime(scene, 2)) return;
  const angle = between(0, HALF_TURN * 2);
  const distance = between(130, 210);
  const life = 13;
  sprites.add({
    key: `${heroId}/${PARTICLES[HERO_KITS[heroId].style].key}`,
    x: point.x + Math.cos(angle) * distance,
    y: point.y + Math.sin(angle) * distance,
    vx: (-Math.cos(angle) * distance) / life,
    vy: (-Math.sin(angle) * distance) / life,
    life,
    size: [0.2, 0.55],
    alpha: [0.4, 1],
    spin: 0.1,
  });
}

/**
 * Wraps a hero in a burning bird.
 *
 * @param scene - The scene.
 * @param fighter - The hero.
 * @param chest - The middle of the hero's body.
 */
function showBird(scene: PowerScene, { heroId, facing }: Fighter, chest: Point): void {
  if (!isTime(scene, 1)) return;
  const { sprites, clock } = scene;
  const flap = Math.sin(clock * 0.45) * 0.22;
  const layer = {
    x: chest.x + facing * 20,
    y: chest.y,
    life: 1.6,
    alpha: [1, 1],
    mirrored: facing === -1,
  } as const;
  sprites.add({ ...layer, key: `${heroId}/wing`, size: [0.78, 0.8], angle: facing * (0.35 + flap) });
  sprites.add({ ...layer, key: `${heroId}/wing`, size: [0.62, 0.64], angle: facing * (0.95 + flap) });
  sprites.add({ ...layer, key: `${heroId}/bird`, size: [0.72, 0.74] });
  const tail = { x: chest.x - facing * 200, y: chest.y + between(-50, 50) };
  showSwirl(sprites, heroId, tail, { vx: -facing * 6, vy: between(-4, 1), size: between(0.8, 1.4) });
}

/**
 * Draws a beam from a hero's hands to the end of the arena.
 *
 * @param scene - The scene.
 * @param fighter - The hero.
 * @param hand - Where it starts.
 * @param power - How wide it is, from 0 to 1.
 */
function drawBeam(scene: PowerScene, { heroId, facing }: Fighter, hand: Point, power: number): void {
  const { graphics, sprites } = scene;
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
  if (isTime(scene, 2)) {
    const angle = facing === 1 ? 0 : HALF_TURN;
    scatter(sprites, heroId, hand, { count: 3, speed: 26, size: 0.9, angle, spread: 1.4 });
  }
}

/**
 * Shows the effects around a fighter who uses a power.
 *
 * @param scene - The scene.
 * @param fighter - The fighter.
 * @param figure - Where their hands, feet and chest are.
 */
export function showPower(scene: PowerScene, fighter: Fighter, { tips }: Figure): void {
  const { heroId, moveId, mode, age, facing } = fighter;
  if (mode !== "attack" || !moveId) return;
  const { style, glides } = HERO_KITS[heroId];
  const move = getMove(heroId, moveId);
  if (move.rank < 3) return;
  const { sprites, graphics, ground } = scene;
  const isStriking = age >= move.startup && age < move.startup + move.active;
  const isCharging = age < move.startup;
  const behind = facing === 1 ? HALF_TURN : 0;

  if (moveId === "super" && isCharging) {
    gatherPower(scene, fighter, tips.frontHand);
    if (style === "storm") {
      drawLightning(graphics, {
heroId,
        from: tips.frontHand,
        to: { x: tips.frontHand.x + between(-90, 90), y: tips.frontHand.y + between(-90, 90) },
        width: 4,
        jitter: 14,
      });
    }
    return;
  }
  if (isCharging && isTime(scene, 3)) {
    scatter(sprites, heroId, tips.frontHand, { count: 1, speed: 3, size: 0.5 });
  }
  if (!isStriking) return;

  if (moveId === "super" && style === "fire") showBird(scene, fighter, tips.chest);
  if (moveId === "super" && style === "storm") {
    const shown = age - move.startup;
    const power = Math.min(1, shown / 5, (move.active - shown) / 8);
    drawBeam(scene, fighter, tips.frontHand, power);
  }
  if (moveId === "rising" && style === "storm") {
    drawLightning(graphics, {
heroId,
      from: { x: fighter.x, y: -40 },
      to: { x: fighter.x + between(-20, 20), y: ground },
      width: 13,
      jitter: 40,
    });
  }
  if (!isTime(scene, 1)) return;
  if (moveId === "rising" && style === "fire") {
    scatter(sprites, heroId, tips.frontHand, { count: 2, speed: 5, size: 0.9 });
    const base = { x: fighter.x + facing * 60 + between(-45, 45), y: ground };
    if (isTime(scene, 2)) {
      // A column of fire between the ground and the fist.
      const flame = { x: base.x + between(-30, 30), y: ground - between(0, fighter.y + 160) };
      showSwirl(sprites, heroId, flame, { vx: facing, vy: between(-15, -6), size: between(0.6, 1.15) });
    }
    scatter(sprites, heroId, base, { count: 1, speed: 22, size: 0.9, angle: UP, spread: 0.5 });
  }
  if (moveId === "rush") {
    const start = style === "storm" || glides ? tips.frontHand : tips.frontFoot;
    if (style === "fire" && isTime(scene, 2)) {
      const flame = {
        x: start.x - facing * between(0, 260),
        y: start.y + between(-60, 50),
      };
      showSwirl(sprites, heroId, flame, { vx: -facing * 4, vy: between(-5, 1), size: between(0.45, 1) });
    }
    scatter(sprites, heroId, start, { count: 3, speed: 10, size: 0.95, angle: behind, spread: 1.3 });
    scatter(sprites, heroId, tips.chest, { count: 2, speed: 6, size: 0.8, angle: behind, spread: 2 });
    if (style === "storm") {
      drawLightning(graphics, {
heroId,
        from: tips.chest,
        to: { x: tips.chest.x - facing * 260, y: tips.chest.y + between(-30, 30) },
        width: 9,
        jitter: 26,
      });
    }
  }
}

/**
 * Lets ice break out of the ground.
 *
 * @param sprites - Where to add the pictures.
 * @param heroId - Whose ice.
 * @param point - Where on the ground.
 * @param size - How big.
 * @param delay - Steps to wait first.
 */
function raiseSpike(sprites: Sprites, heroId: HeroId, { x, y }: Point, size: number, delay: number): void {
  const options = { key: `${heroId}/spike`, x, y: y + 8, life: 34, alpha: [1, 0.85], pops: true } as const;
  sprites.add({ ...options, size: [size, size * 0.2], delay, angle: between(-0.12, 0.12) });
}

/**
 * Shows the start of a power.
 *
 * @param scene - The scene.
 * @param fighter - Who uses it.
 */
export function showPowerStart({ sprites, ground }: PowerScene, fighter: Fighter): void {
  const { heroId, moveId, x, facing } = fighter;
  if (HERO_KITS[heroId].style !== "ice" || moveId !== "rising") return;
  const { startup } = getMove(heroId, moveId);
  for (const [index, distance] of [105, 200, 300].entries()) {
    const point = { x: x + facing * distance, y: ground };
    raiseSpike(sprites, heroId, point, 0.62 + index * 0.17, startup - 3 + index * 3);
  }
}

/**
 * Tells whether a shot runs along the ground as a wave instead of flying.
 *
 * @param shot - The shot.
 * @returns Whether it is a wave.
 */
export function isWave({ heroId, moveId }: Shot): boolean {
  return moveId === "super" && HERO_KITS[heroId].style === "ice";
}

/**
 * Shows a shot on its way.
 *
 * @param scene - The scene.
 * @param shot - The shot.
 */
export function showShot(scene: PowerScene, shot: Shot): void {
  const { heroId, x, facing, data } = shot;
  const { style } = HERO_KITS[heroId];
  const { sprites, graphics, ground, clock } = scene;
  const center = { x, y: ground - data.altitude };
  const behind = facing === 1 ? HALF_TURN : 0;
  if (isWave(shot)) {
    if (isTime(scene, 4)) {
      const place = { x: x + facing * between(-20, 40), y: ground };
      raiseSpike(sprites, heroId, place, between(1, 1.35), 0);
      scatter(sprites, heroId, place, { count: 4, speed: 16, size: 1, angle: UP, spread: 1.6 });
    }
    return;
  }
  if (style === "storm") {
    drawLightning(graphics, {
heroId,
      from: { x: x - facing * 90, y: center.y + between(-14, 14) },
      to: { x: x + facing * 40, y: center.y },
      width: 8,
      jitter: 22,
    });
  }
  if (!isTime(scene, 1)) return;
  const wobble = 1 + Math.sin(clock * 0.6) * 0.1;
  const looks = {
    fire: { key: "flame", size: 1.35, angle: facing === 1 ? UP : -UP },
    ice: { key: "shard", size: 0.75, angle: facing === 1 ? 0 : HALF_TURN },
    storm: { key: "orb", size: 0.62, angle: 0 },
  } as const;
  const { key, size, angle } = looks[style];
  sprites.add({ key: `${heroId}/${key}`, ...center, life: 2.2, size: [size * wobble, size], alpha: [1, 0.8], angle });
  if (style === "fire" && isTime(scene, 3)) {
    showSwirl(sprites, heroId, center, { vx: -facing * 2, vy: between(-3, 1), size: between(0.45, 0.8) });
  }
  scatter(sprites, heroId, center, { count: 1, speed: 7, size: 0.75, angle: behind, spread: 1.2 });
}
