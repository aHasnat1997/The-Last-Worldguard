import { prepareEffects, playEffect } from "@/lib/audio/effects";
import { duckMusic } from "@/lib/audio/mixer";
import { playMusic, prepareMusic } from "@/lib/audio/music";
import { EFFECT_NAMES } from "@/lib/audio/sound-files";
import { getGroundMusic, LAST_GROUND } from "@/lib/data/grounds";
import type { Challenge } from "@/types/match";

import type { Match } from "../engine/match";
import type { FightEvent } from "../engine/types";
import { listCues, type Cue } from "./sound-cues";

/** Sounds of the same kind within this many steps blur together, so later ones are quieter. */
const CROWDED = { steps: 12, volume: 0.55 } as const;
/** How far a fighter is from the middle when their sounds come from one side only. */
const PAN_DISTANCE = 1400;
/** How quiet the music gets, and for how many seconds, when something big happens. */
const DUCKS = {
  super: { volume: 0.3, seconds: 1.1 },
  ko: { volume: 0.2, seconds: 1.8 },
} as const;

/**
 * Starts to load every sound of a fight and the music of its first two rounds.
 * Nobody waits for them: what is not there yet stays silent, and the music
 * joins in as soon as it has arrived.
 *
 * @param challenge - The fight.
 */
export function prepareFightSounds({ grounds }: Challenge): void {
  void prepareEffects(EFFECT_NAMES);
  for (const { scenery } of grounds) void prepareMusic(getGroundMusic(scenery));
}

/**
 * Follows a fight and plays its music and sounds.
 *
 * @param match - The fight. It is only read.
 * @param challenge - The places of the rounds.
 * @returns Call it after every step with what happened.
 */
export function createFightSounds(
  match: Match,
  { grounds }: Challenge,
): (events: readonly FightEvent[]) => void {
  const lastPlayed = new Map<Cue["effect"], number>();
  let waiting: (Cue & { at: number })[] = [];
  let clock = 0;
  let round = 0;

  const play = ({ effect, x, volume = 1, rate = 1 }: Cue) => {
    const { left, right } = match.fighters;
    const isCrowded = clock - (lastPlayed.get(effect) ?? -Infinity) < CROWDED.steps;
    lastPlayed.set(effect, clock);
    playEffect(effect, {
      volume: isCrowded ? volume * CROWDED.volume : volume,
      rate,
      // The camera looks at the middle between both fighters.
      pan: x === undefined ? 0 : Math.max(-1, Math.min(1, (x - (left.x + right.x) / 2) / PAN_DISTANCE)),
    });
  };

  return (events) => {
    clock += 1;
    if (match.round !== round) {
      round = match.round;
      playMusic(getGroundMusic(grounds[round - 1]?.scenery ?? LAST_GROUND));
    }
    for (const cue of listCues(match, events)) waiting.push({ ...cue, at: clock + (cue.delay ?? 0) });
    // Steps instead of a timer, because the fight can be paused or in slow motion.
    for (const cue of waiting) if (cue.at <= clock) play(cue);
    waiting = waiting.filter(({ at }) => at > clock);
    for (const { type } of events) {
      if (type === "super" || type === "ko") duckMusic(DUCKS[type].volume, DUCKS[type].seconds);
    }
  };
}
