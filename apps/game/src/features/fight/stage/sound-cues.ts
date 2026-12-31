import type { EffectName } from "@/lib/audio/sound-files";
import type { HeroId, Side } from "@/types/hero";

import { TIMING } from "../engine/constants";
import { HERO_KITS } from "../engine/hero-kits";
import type { Match } from "../engine/match";
import { getMove } from "../engine/moves";
import type { FightEvent, MoveId } from "../engine/types";

/** One sound that belongs to a moment of the fight. */
export interface Cue {
  /** The sound. */
  effect: EffectName;
  /** Where it happens in the arena. Left out for sounds from everywhere. */
  x?: number;
  /** Makes it quieter, from 0 to 1. */
  volume?: number;
  /** Below 1 it is deeper, above 1 higher. */
  rate?: number;
  /** Steps to wait. */
  delay?: number;
}

/** Speed at which a falling body makes the loudest sound. */
const HARD_FALL = 24;
/** Steps between the last hit and the bell, so that both can be heard. */
const BELL_DELAY = 24;

/**
 * Tells how deep the sounds of a hero are. Strong heroes sound heavier.
 *
 * @param heroId - The hero.
 * @returns The rate to play them at.
 */
function getDepth(heroId: HeroId): number {
  return 1 / HERO_KITS[heroId].stats.strength;
}

/**
 * Lists the sounds of an attack that starts.
 *
 * @param heroId - The attacker.
 * @param moveId - The attack.
 * @param x - Where they stand.
 * @returns The sounds.
 */
function listAttackCues(heroId: HeroId, moveId: MoveId, x: number): Cue[] {
  const { style } = HERO_KITS[heroId];
  const move = getMove(heroId, moveId);
  const rate = getDepth(heroId);
  if (moveId === "super") {
    const start: Cue = { effect: "super-start", rate };
    // Something that flies sounds when it leaves, which the rules report.
    if (move.shot) return [start];
    return [start, { effect: `${style}-super`, x, rate, delay: TIMING.superFreeze + move.startup }];
  }
  if (moveId === "shot") return [{ effect: `${style}-charge`, x, rate }];
  if (moveId === "rising" || moveId === "rush") {
    return [
      { effect: `${style}-shot`, x, rate },
      { effect: "swing-heavy", x, rate },
    ];
  }
  return [{ effect: move.weight === "light" ? "swing-light" : "swing-heavy", x, rate }];
}

/**
 * Lists the sounds of something that happened.
 *
 * @param match - The fight.
 * @param event - What happened.
 * @returns The sounds.
 */
function listEventCues({ fighters }: Match, event: FightEvent): Cue[] {
  const at = (side: Side) => fighters[side].x;
  switch (event.type) {
    case "hit":
    case "guard": {
      const { x, weight, heroId } = event;
      const rate = getDepth(heroId);
      const isGuard = event.type === "guard";
      const cues: Cue[] = [{ effect: isGuard ? "guard" : `hit-${weight}`, x, rate }];
      if (weight === "power" || weight === "super") {
        const { style } = HERO_KITS[heroId];
        cues.push({ effect: `${style}-burst`, x, rate, volume: isGuard ? 0.5 : 0.9 });
      }
      return cues;
    }
    case "swing":
    case "power":
    case "super":
      return listAttackCues(fighters[event.side].heroId, event.moveId, at(event.side));
    case "shot": {
      const { heroId, moveId, x } = event.shot;
      const kind = moveId === "super" ? "super" : "shot";
      return [{ effect: `${HERO_KITS[heroId].style}-${kind}`, x, rate: getDepth(heroId) }];
    }
    case "shotEnd":
      return [];
    case "floor":
      return [{ effect: "floor", x: at(event.side), volume: Math.min(1, 0.5 + event.speed / HARD_FALL / 2) }];
    case "ko":
      return [{ effect: "knockout" }];
    case "bell":
      return [{ effect: "bell", delay: BELL_DELAY }];
    default:
      // The names of the remaining movements are also the names of their sounds.
      return [{ effect: event.type === "leap" ? "jump" : event.type, x: at(event.side) }];
  }
}

/**
 * Lists every sound of one step of the fight.
 *
 * @param match - The fight after the step.
 * @param events - What happened in it.
 * @returns The sounds.
 */
export function listCues(match: Match, events: readonly FightEvent[]): Cue[] {
  const cues = events.flatMap((event) => listEventCues(match, event));
  if (match.phase === "intro" && match.freeze === 0) {
    if (match.age === 1) cues.push({ effect: "round-start" });
    if (match.age === TIMING.readyUntil) cues.push({ effect: "fight" });
  }
  return cues;
}
