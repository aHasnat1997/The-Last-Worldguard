import * as Phaser from "phaser";

import { getStatus } from "../engine/status";
import { createMatch } from "../engine/match";
import type { Control } from "../engine/types";
import type { FightStatus } from "../types";
import { calmMusic } from "@/lib/audio/mixer";
import { LAST_GROUND } from "@/lib/data/grounds";
import { wantsLessMotion } from "@/lib/motion";
import type { Challenge, Outcome } from "@/types/match";

import { drawEffects } from "./effect-art";
import { FightScene, type StageAssets } from "./fight-scene";
import { loadGround } from "./grounds";
import { createPlayerControls } from "./keyboard";
import { loadFrameArt } from "../frames/frame-loader";
import { createFightSounds, prepareFightSounds } from "./fight-sounds";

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
  /** Presses or releases a control, for buttons on the screen. */
  press: (control: Control, isHeld: boolean) => void;
  /** Ends everything and removes the picture. */
  destroy: () => void;
}

/** Starts a fight whose pictures have been loaded. */
export type StartStage = (options: StageOptions) => Stage;

/**
 * Loads everything a fight shows.
 *
 * @param challenge - Who fights, and where.
 * @returns The pictures.
 */
async function loadAssets({ player, opponent, grounds: places }: Challenge): Promise<StageAssets> {
  const [left, right, effects, ...grounds] = await Promise.all([
    loadFrameArt(player.heroId),
    loadFrameArt(opponent.heroId),
    drawEffects([player.heroId, opponent.heroId]),
    ...places.map(({ scenery }) => loadGround(scenery)),
    loadGround(LAST_GROUND),
  ]);
  return { heroes: { left, right }, effects, grounds };
}

/**
 * Loads everything a fight needs.
 *
 * @param challenge - Who fights, and where.
 * @returns A function that starts the fight. Each call starts a new one.
 */
export async function prepareStage(challenge: Challenge): Promise<StartStage> {
  const [assets] = await Promise.all([loadAssets(challenge), prepareFightSounds(challenge)]);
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
  challenge: Challenge,
  assets: StageAssets,
  { parent, onStatus, onFinish }: StageOptions,
): Stage {
  const { player, opponent } = challenge;
  const skill = SKILL.base + (opponent.level - player.level) * SKILL.perLevel;
  const match = createMatch({
    heroes: { left: player.heroId, right: opponent.heroId },
    skill: Math.min(SKILL.max, Math.max(SKILL.min, skill)),
    seed: Date.now(),
  });

  let isPaused = false;
  let shown = "";
  const playSounds = createFightSounds(match, challenge);
  const controls = createPlayerControls(() => !isPaused);
  const scene = new FightScene({
    match,
    assets,
    readControls: controls.read,
    isCalm: wantsLessMotion(),
    onStep: (events) => {
      playSounds(events);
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
      calmMusic(value);
    },
    press: controls.set,
    destroy: () => {
      observer.disconnect();
      controls.destroy();
      calmMusic(false);
      game.destroy(true);
    },
  };
}
