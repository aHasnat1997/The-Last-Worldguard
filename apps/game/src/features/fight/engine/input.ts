import type { Command, Control, Controls, Fighter, InputState } from "./types";

/** A press stays valid this long, so a slightly early press still works. */
const BUFFER_STEPS = 9;
/** A direction counts for a motion this long. */
const MOTION_STEPS = 20;
const DOUBLE_TAP_STEPS = 14;
/** Older directions are forgotten. */
const MAX_DIRECTIONS = 12;

/** Directions as on a phone keypad seen from the side: 6 is forward, 2 is down. */
const NEUTRAL = 5;
const KEYPAD_ROW = 3;
const FORWARD: readonly number[] = [3, 6, 9];
const BACK: readonly number[] = [1, 4, 7];
const DOWN: readonly number[] = [1, 2, 3];

/** Nothing pressed. */
export const NO_CONTROLS: Controls = {
  left: false,
  right: false,
  up: false,
  down: false,
  lightPunch: false,
  heavyPunch: false,
  lightKick: false,
  heavyKick: false,
  power: false,
  super: false,
};

/**
 * Creates the memory of a player's presses.
 *
 * @returns An empty memory.
 */
export function createInput(): InputState {
  return { held: NO_CONTROLS, directions: [], buffered: null, dash: null, clock: 0 };
}

/**
 * Converts the held arrows to a keypad direction.
 *
 * @param controls - The held controls.
 * @param facing - The way the fighter faces.
 * @returns A number from 1 to 9; 5 is no direction.
 */
export function getDirection(controls: Controls, facing: 1 | -1): number {
  const horizontal = (Number(controls.right) - Number(controls.left)) * facing;
  const vertical = Number(controls.up) - Number(controls.down);
  return NEUTRAL + horizontal + vertical * KEYPAD_ROW;
}

/**
 * Checks whether the player holds away from the opponent, which guards.
 *
 * @param fighter - The fighter.
 * @returns True while guarding.
 */
export function isHoldingBack({ input, facing }: Fighter): boolean {
  return BACK.includes(getDirection(input.held, facing));
}

/**
 * Checks whether recent directions contain a motion, in order.
 *
 * @param input - The player's presses.
 * @param motion - Groups of directions; one of each group is enough.
 * @returns True when the player made the motion.
 */
function hasMotion(input: InputState, motion: readonly (readonly number[])[]): boolean {
  let next = 0;
  for (const { value, at } of input.directions) {
    if (input.clock - at <= MOTION_STEPS && motion[next]?.includes(value)) next += 1;
  }
  return next >= motion.length;
}

/**
 * Finds out what a press means, including motions such as "down, forward, punch".
 *
 * @param input - The player's presses.
 * @param direction - The direction held now.
 * @param isNew - Tells whether a control was pressed in this step.
 * @returns The command, or null when no button was pressed.
 */
function readCommand(
  input: InputState,
  direction: number,
  isNew: (control: Control) => boolean,
): Command | null {
  const { held } = input;
  const punch = isNew("lightPunch") || isNew("heavyPunch");
  const kick = isNew("lightKick") || isNew("heavyKick");

  if (isNew("super") || (punch && held.lightPunch && held.heavyPunch)) return "super";
  if ((punch || kick) && held.lightPunch && held.lightKick) return "throw";
  if (isNew("power")) {
    if (DOWN.includes(direction)) return "rising";
    return FORWARD.includes(direction) ? "rush" : "shot";
  }
  if (punch && DOWN.includes(direction) && hasMotion(input, [[6], [2]])) return "rising";
  if (punch && FORWARD.includes(direction) && hasMotion(input, [[2], [3, 6]])) return "shot";
  if (kick && BACK.includes(direction) && hasMotion(input, [[2], [1, 4]])) return "rush";
  if (punch) return isNew("heavyPunch") ? "heavyPunch" : "lightPunch";
  if (kick) return isNew("heavyKick") ? "heavyKick" : "lightKick";
  return null;
}

/**
 * Remembers what the player presses in this step.
 *
 * @param fighter - The fighter the player controls.
 * @param controls - The controls held now.
 */
export function readInput({ input, facing }: Fighter, controls: Controls): void {
  const before = input.held;
  const isNew = (control: Control) => controls[control] && !before[control];
  const direction = getDirection(controls, facing);
  const last = input.directions.at(-1);
  input.clock += 1;
  input.held = controls;

  if (direction !== (last?.value ?? NEUTRAL)) {
    const previousTap = input.directions.at(-2);
    const isDoubleTap =
      last?.value === NEUTRAL &&
      previousTap?.value === direction &&
      input.clock - previousTap.at <= DOUBLE_TAP_STEPS;
    if (isDoubleTap && direction === NEUTRAL + 1) input.dash = "dash";
    if (isDoubleTap && direction === NEUTRAL - 1) input.dash = "backdash";
    input.directions.push({ value: direction, at: input.clock });
    if (input.directions.length > MAX_DIRECTIONS) input.directions.shift();
  } else {
    input.dash = null;
  }

  if (input.buffered) {
    input.buffered.age += 1;
    if (input.buffered.age > BUFFER_STEPS) input.buffered = null;
  }
  const command = readCommand(input, direction, isNew);
  if (command) input.buffered = { command, age: 0 };
}
