import type { Command, MoveId } from "./types";

/** What pressing a button again leads to, once an attack has connected. */
const CHAINS: Readonly<Partial<Record<MoveId, Partial<Record<Command, MoveId>>>>> = {
  lightPunch: { lightPunch: "lightKick" },
  crouchPunch: { lightPunch: "uppercut" },
  lightKick: { lightPunch: "heavyPunch", lightKick: "heavyKick" },
  heavyPunch: { lightPunch: "uppercut", heavyPunch: "uppercut" },
  heavyKick: { lightKick: "uppercut", heavyKick: "uppercut" },
  airPunch: { lightPunch: "airKick", lightKick: "airKick" },
  airKick: { lightPunch: "airSlam", lightKick: "airSlam", heavyKick: "airSlam" },
};

/**
 * Finds the next attack of a chain, so that even one button makes a full
 * combo: hits on the ground, a launch, hits in the air and a slam.
 *
 * @param current - The attack that has just connected.
 * @param command - What the player pressed.
 * @returns The next attack, or null when the chain has none for this button.
 */
export function getNextInChain(current: MoveId, command: Command): MoveId | null {
  return CHAINS[current]?.[command] ?? null;
}
