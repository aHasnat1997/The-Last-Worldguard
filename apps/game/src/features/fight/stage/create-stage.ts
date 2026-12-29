import * as Phaser from "phaser";

import nivara from "@/assets/backgrounds/nivara-battleground.webp";
import brokenMoon from "@/assets/backgrounds/broken-moon.webp";
import tarshan from "@/assets/backgrounds/tarshan-battleground.webp";
import zarok from "@/assets/backgrounds/zarok-battleground.webp";
import { getStatus } from "../engine/status";
import { createMatch } from "../engine/match";
import type { Control } from "../engine/types";
import type { FightStatus } from "../types";
import type { Challenge, Outcome } from "@/types/match";

import { drawEffects } from "./effect-art";
import { FightScene, type StageAssets } from "./fight-scene";
import { createPlayerControls } from "./keyboard";
import { loadRig } from "./rig-loader";
import { createSounds } from "./sounds";

/** A place whose picture still has to be loaded. */
interface GroundSource {
  /** The address of the picture. */
  source: string;
  /** The color of its ground in shadow. */
  shadow: number;
}

const BROKEN_MOON: GroundSource = { source: brokenMoon, shadow: 0x2a2546 };
const GROUNDS: Readonly<Partial<Record<string, GroundSource>>> = {
  Zarok: { source: zarok, shadow: 0x301128 },
  Nivara: { source: nivara, shadow: 0x30507f },
  Tarshan: { source: tarshan, shadow: 0x1d1340 },
};
/** More than two pixels per point costs speed and nobody sees it. */
const MAX_DENSITY = 2;
/** How good an opponent of the player's own level is, and what a level adds. */
const SKILL = { base: 0.42, perLevel: 0.08, min: 0.15, max: 0.9 } as const;

/** What a fight needs to start. */
export interface StageOptions {
  /** The element to fill with the picture. */
  parent: HTMLElement;
  /** Called when something on the interface changes. */
  onStatus: (status: FightStatus) => void;
  /** Called when the fight is decided. */
  onFinish: (outcome: Outcome) => void;
}

/** A running fight. */
export interface Stage {
  /** Stops or continues the fight. */
  setPaused: (isPaused: boolean) => void;
  /** Turns the sound off or on. */
  setMuted: (isMuted: boolean) => void;
  /** Presses or releases a control, for buttons on the screen. */
  press: (control: Control, isHeld: boolean) => void;
  /** Ends everything and removes the picture. */
  destroy: () => void;
}

/** Starts a fight whose pictures have been loaded. */
export type StartStage = (options: StageOptions) => Stage;

/**
 * Loads a picture.
 *
 * @param source - Its address.
 * @returns The picture, ready to be drawn.
 */
async function loadImage(source: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

/**
 * Loads everything a fight shows.
 *
 * @param challenge - Who fights, and where.
 * @returns The pictures.
 */
async function loadAssets({ player, opponent, grounds: planets }: Challenge): Promise<StageAssets> {
  const places = [...planets.map((planet) => GROUNDS[planet] ?? BROKEN_MOON), BROKEN_MOON];
  const [left, right, effects, ...grounds] = await Promise.all([
    loadRig(player.heroId),
    loadRig(opponent.heroId),
    drawEffects(),
    ...places.map(async ({ source, shadow }) => ({ image: await loadImage(source), shadow })),
  ]);
  return { rigs: { left, right }, effects, grounds };
}

/**
 * Loads everything a fight needs.
 *
 * @param challenge - Who fights, and where.
 * @returns A function that starts the fight. Each call starts a new one.
 */
export async function prepareStage(challenge: Challenge): Promise<StartStage> {
  const assets = await loadAssets(challenge);
  return (options) => startStage(challenge, assets, options);
}

/**
 * Starts a fight.
 *
 * @param challenge - Who fights, and where.
 * @param assets - The pictures.
 * @param options - See {@link StageOptions}.
 * @returns The running fight.
 */
function startStage(
  { player, opponent }: Challenge,
  assets: StageAssets,
  { parent, onStatus, onFinish }: StageOptions,
): Stage {
  const skill = SKILL.base + (opponent.level - player.level) * SKILL.perLevel;
  const match = createMatch({
    heroes: { left: player.heroId, right: opponent.heroId },
    skill: Math.min(SKILL.max, Math.max(SKILL.min, skill)),
    seed: Date.now(),
  });

  let isPaused = false;
  let shown = "";
  const sounds = createSounds();
  const controls = createPlayerControls(() => !isPaused);
  const scene = new FightScene({
    match,
    assets,
    readControls: controls.read,
    isCalm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    onStep: (events) => {
      events.forEach(sounds.play);
      const status = getStatus(match);
      const text = JSON.stringify(status);
      if (text !== shown) {
        shown = text;
        onStatus(status);
      }
      if (match.outcome) onFinish(match.outcome);
    },
  });

  const density = Math.min(MAX_DENSITY, window.devicePixelRatio);
  const getSize = () => ({
    width: Math.max(1, Math.round(parent.clientWidth * density)),
    height: Math.max(1, Math.round(parent.clientHeight * density)),
  });
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    ...getSize(),
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / density },
    scene,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  });
  const observer = new ResizeObserver(() => {
    const { width, height } = getSize();
    game.scale.resize(width, height);
  });
  observer.observe(parent);

  return {
    setPaused: (value) => {
      isPaused = value;
      controls.release();
      scene.setPaused(value);
    },
    setMuted: sounds.setMuted,
    press: controls.set,
    destroy: () => {
      observer.disconnect();
      controls.destroy();
      sounds.destroy();
      game.destroy(true);
    },
  };
}
