import { getMove } from "../engine/moves";
import type { MoveId } from "../engine/types";
import type { HeroId } from "@/types/hero";

/** How to do a move, with a keyboard and with the buttons on the screen. */
export interface Instruction {
  /** The move's name. */
  name: string;
  /** The keys. */
  keys: string;
  /** The buttons on a touch screen. */
  touch: string;
}

/** One key and what it does. */
export interface KeyAction {
  /** The text on the key. */
  keyName: string;
  /** What it does. */
  action: string;
}

/** The keys that move the fighter. */
export const MOVE_KEYS: readonly KeyAction[] = [
  { keyName: "←", action: "Walk left" },
  { keyName: "→", action: "Walk right" },
  { keyName: "↑", action: "Jump" },
  { keyName: "↓", action: "Crouch" },
];

/** The keys that attack, in the two rows they have on the keyboard. */
export const ATTACK_KEYS: readonly KeyAction[] = [
  { keyName: "Q", action: "Light punch" },
  { keyName: "W", action: "Heavy punch" },
  { keyName: "E", action: "Super" },
  { keyName: "A", action: "Light kick" },
  { keyName: "S", action: "Heavy kick" },
  { keyName: "D", action: "Power" },
];

/** Single attacks, for lists without a picture of the keys. */
export const ATTACKS: readonly Instruction[] = [
  { name: "Light and heavy punch", keys: "Q, W", touch: "Punch, Punch+" },
  { name: "Light and heavy kick", keys: "A, S", touch: "Kick, Kick+" },
];

/** What every hero can do besides single attacks. "Forward" is towards the opponent. */
export const TECHNIQUES: readonly Instruction[] = [
  { name: "Combo", keys: "Q again and again", touch: "Punch again and again" },
  { name: "Slam", keys: "W in the air", touch: "Punch+ in the air" },
  { name: "Throw", keys: "Q + A up close", touch: "Punch + Kick up close" },
  { name: "Uppercut", keys: "Down + W", touch: "Down + Punch+" },
  { name: "Sweep", keys: "Down + S", touch: "Down + Kick+" },
  { name: "Guard", keys: "Hold back", touch: "Hold back" },
  { name: "Dash", keys: "Tap forward twice", touch: "Push forward twice" },
];

const POWERS: readonly (Omit<Instruction, "name"> & { id: MoveId })[] = [
  { id: "shot", keys: "D", touch: "Power" },
  { id: "rush", keys: "Forward + D", touch: "Forward + Power" },
  { id: "rising", keys: "Down + D", touch: "Down + Power" },
  { id: "super", keys: "E with full power", touch: "Super with full power" },
];

/**
 * Lists a hero's own powers.
 *
 * @param heroId - The hero.
 * @returns The powers and how to use them.
 */
export function getPowerInstructions(heroId: HeroId): Instruction[] {
  return POWERS.map(({ id, ...how }) => ({ name: getMove(heroId, id).name, ...how }));
}
