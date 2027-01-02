import type { Match } from "./match";
import type { Fighter, FightEvent } from "./types";

/** A moment of a fight that can be brought back. */
export type Snapshot = Readonly<Match>;

/**
 * Copies a fighter, with everything that the rules change in place.
 *
 * @param fighter - The fighter.
 * @returns The copy.
 */
function copyFighter(fighter: Fighter): Fighter {
  const { input } = fighter;
  return {
    ...fighter,
    input: {
      ...input,
      directions: [...input.directions],
      buffered: input.buffered && { ...input.buffered },
    },
  };
}

/**
 * Remembers a moment of a fight. Written out by hand, because it runs in every
 * step and a general copy would be many times slower.
 *
 * @param match - The fight. The computer's mind is not copied, because it never plays online.
 * @returns The moment. Nothing that happens later changes it.
 */
export function takeSnapshot(match: Match): Snapshot {
  const { fighters, shots } = match;
  return {
    ...match,
    fighters: { left: copyFighter(fighters.left), right: copyFighter(fighters.right) },
    shots: shots.map((shot) => ({ ...shot })),
  };
}

/**
 * Brings a moment back.
 *
 * @param match - The fight. It is changed.
 * @param snapshot - The moment. It can be used again.
 */
export function restoreSnapshot(match: Match, snapshot: Snapshot): void {
  // A second copy, because the rules go on changing what the fight holds.
  Object.assign(match, takeSnapshot(snapshot));
}

/**
 * Names what happened, so that the same thing is recognized when a part of
 * the fight is calculated again.
 *
 * @param event - What happened.
 * @returns The name.
 */
export function nameEvent(event: FightEvent): string {
  switch (event.type) {
    case "hit":
    case "guard":
      return `${event.type} ${event.by} ${event.weight}`;
    case "swing":
    case "power":
    case "super":
      return `${event.type} ${event.side} ${event.moveId}`;
    case "shot":
    case "shotEnd":
      return `${event.type} ${event.shot.side}`;
    case "bell":
      return event.type;
    default:
      return `${event.type} ${event.side}`;
  }
}
