/** What the opponent's device has sent in the current fight. */
export interface FightLink {
  /** Whether both devices have loaded the fight. */
  hasStarted: boolean;
  /** What they hold in each step from the first one on. */
  steps: number[];
  /** How many steps they seemed to be ahead, when they last told. */
  ahead: number;
  /** Checksums by step. */
  checks: Map<number, number>;
}

let link = createLink();

/**
 * Creates an empty link.
 *
 * @returns The link.
 */
function createLink(): FightLink {
  return { hasStarted: false, steps: [], ahead: 0, checks: new Map() };
}

/**
 * Finds what has arrived for the current fight. Not in a store, because it
 * changes with every step and only the stage reads it.
 *
 * @returns The link.
 */
export function getFightLink(): FightLink {
  return link;
}

/** Forgets the last fight before a new one. */
export function resetFightLink(): void {
  link = createLink();
}
