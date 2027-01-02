import * as Phaser from "phaser";

import { createMatch, type Match } from "../engine/match";
import type { StepControls } from "../engine/messages";
import { createRollback } from "../engine/rollback";
import { getStatus } from "../engine/status";
import type { Control } from "../engine/types";
import { getSides } from "../sides";
import type { FightStatus } from "../types";
import { calmMusic } from "@/lib/audio/mixer";
import { LAST_GROUND } from "@/lib/data/grounds";
import { createProgress } from "@/lib/download";
import { wantsLessMotion } from "@/lib/motion";
import { getLatency, sendOnline } from "@/lib/online/connection";
import { getFightLink } from "@/lib/online/fight-link";
import type { Side } from "@/types/hero";
import type { Challenge, Outcome } from "@/types/match";

import { drawEffects } from "./effect-art";
import { FightScene, type StageAssets } from "./fight-scene";
import { loadGround } from "./grounds";
import { createPlayerControls, type PlayerControls } from "./keyboard";
import { createSharpness } from "./sharpness";
import { loadFrameArt } from "../frames/frame-loader";
import { createFightSounds, prepareFightSounds } from "./fight-sounds";

/** How good an opponent of the player's own level is, and what a level adds. */
const SKILL = { base: 0.42, perLevel: 0.08, min: 0.15, max: 0.9 } as const;

/** Milliseconds without news from the opponent before the player is told. */
const PATIENCE = 500;

/** Kept between fights, so a slow device finds its sharpness only once. */
const sharpness = createSharpness(window.devicePixelRatio);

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
 * @param onProgress - Receives how much has arrived, from 0 to 1.
 * @returns The pictures.
 */
async function loadAssets(
  challenge: Challenge,
  onProgress: (share: number) => void,
): Promise<StageAssets> {
  const { add } = createProgress(onProgress);
  const { left: first, right: second } = getSides(challenge);
  const [left, right, effects, ...grounds] = await Promise.all([
    loadFrameArt(first.heroId, add),
    loadFrameArt(second.heroId, add),
    drawEffects([...new Set([first.heroId, second.heroId])]),
    ...challenge.grounds.map(({ scenery }) => loadGround(scenery, add())),
    loadGround(LAST_GROUND, add()),
  ]);
  return { heroes: { left, right }, effects, grounds };
}

/**
 * Loads everything a fight needs.
 *
 * @param challenge - Who fights, and where.
 * @param onProgress - Receives how much has arrived, from 0 to 1.
 * @returns A function that starts the fight. Each call starts a new one.
 */
export async function prepareStage(
  challenge: Challenge,
  onProgress: (share: number) => void,
): Promise<StartStage> {
  prepareFightSounds(challenge);
  const assets = await loadAssets(challenge, onProgress);
  return (options) => startStage(challenge, assets, options);
}

/**
 * Connects a fight with the opponent's device. Both run the same rules, only
 * tell each other what is held, and correct themselves when they guessed wrong.
 *
 * @param match - The fight.
 * @param side - Where the player stands.
 * @param sample - Reads what the player holds.
 * @returns Reads what both hold, and ends each step.
 */
function connectFight(match: Match, side: Side, sample: PlayerControls["read"]) {
  const rollback = createRollback({
    match,
    side,
    latency: getLatency(),
    link: getFightLink(),
    sample,
    sendSteps: (steps, ahead) => sendOnline({ type: "steps", steps, ahead }),
    sendCheck: (step, sum) => sendOnline({ type: "check", step, sum }),
    onBroken: () => sendOnline({ type: "broken" }),
  });
  sendOnline({ type: "ready" });
  return rollback;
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
  const { player, opponent, online } = challenge;
  const sides = getSides(challenge);
  const skill = SKILL.base + (opponent.level - player.level) * SKILL.perLevel;
  const match = createMatch({
    heroes: { left: sides.left.heroId, right: sides.right.heroId },
    skill: Math.min(SKILL.max, Math.max(SKILL.min, skill)),
    seed: Date.now(),
  });

  let isPaused = false;
  let shown = "";
  const show = (status: FightStatus) => {
    const text = JSON.stringify(status);
    if (text === shown) return;
    shown = text;
    onStatus(status);
  };
  const playSounds = createFightSounds(match, challenge);
  const controls = createPlayerControls(() => !isPaused);
  const link = online ? connectFight(match, online.side, controls.read) : null;
  let waitingSince: number | null = null;
  const readControls = (): StepControls | null => {
    if (!link) return { left: controls.read() };
    const held = link.read();
    const now = performance.now();
    waitingSince = held ? null : (waitingSince ?? now);
    if (waitingSince !== null && now - waitingSince > PATIENCE) {
      const message = `Waiting for ${opponent.name ?? "opponent"}`;
      show({ ...getStatus(match, sides.own), message });
    }
    return held;
  };
  const scene = new FightScene({
    match,
    assets,
    readControls,
    settle: (events) => link?.settle(events) ?? events,
    isCalm: wantsLessMotion(),
    onStep: (events) => {
      playSounds(events);
      show(getStatus(match, sides.own));
      if (!match.outcome) return;
      if (link) sendOnline({ type: "finished" });
      // The rules see the fight from the left.
      const hasWon = (match.outcome === "won") === (sides.own === "left");
      onFinish(hasWon ? "won" : "lost");
    },
  });

  const getSize = () => ({
    width: Math.max(1, Math.round(parent.clientWidth * sharpness.get())),
    height: Math.max(1, Math.round(parent.clientHeight * sharpness.get())),
  });
  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent,
    ...getSize(),
    scale: { mode: Phaser.Scale.NONE, zoom: 1 / sharpness.get() },
    scene,
    banner: false,
    audio: { noAudio: true },
    input: { keyboard: false, mouse: false, touch: false, gamepad: false },
  });
  const fit = () => {
    const { width, height } = getSize();
    game.scale.setZoom(1 / sharpness.get());
    game.scale.resize(width, height);
  };
  const observer = new ResizeObserver(fit);
  observer.observe(parent);
  // The browser's own time, because Phaser evens out what it passes on.
  let shownAt: number | null = null;
  game.events.on(Phaser.Core.Events.PRE_STEP, (time: number) => {
    if (shownAt !== null && sharpness.watch(time - shownAt)) fit();
    shownAt = time;
  });

  return {
    setPaused: (value) => {
      isPaused = value;
      controls.release();
      calmMusic(value);
      // An opponent elsewhere fights on. The menu then only takes the controls.
      if (!link) scene.setPaused(value);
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
