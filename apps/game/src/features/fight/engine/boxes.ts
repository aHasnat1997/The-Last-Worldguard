import { getMove } from "./moves";
import type { Area, Box, Fighter, Shot } from "./types";

/** The body that can be hit, by stance. */
const BODY: Readonly<Record<"standing" | "low" | "air" | "lying", Box>> = {
  standing: { x: -62, y: 0, width: 124, height: 330 },
  low: { x: -68, y: 0, width: 136, height: 215 },
  air: { x: -65, y: 40, width: 130, height: 250 },
  lying: { x: -120, y: 0, width: 240, height: 110 },
};

/**
 * Checks whether two areas touch.
 *
 * @param a - One area.
 * @param b - The other area.
 * @returns True when they overlap.
 */
export function overlaps(a: Area, b: Area): boolean {
  return a.left < b.right && b.left < a.right && a.bottom < b.top && b.bottom < a.top;
}

/**
 * Places a box in front of a fighter.
 *
 * @param fighter - The fighter.
 * @param box - The box.
 * @returns The area it covers in the arena.
 */
function place({ x, y, facing }: Fighter, box: Box): Area {
  const near = x + box.x * facing;
  const far = x + (box.x + box.width) * facing;
  return {
    left: Math.min(near, far),
    right: Math.max(near, far),
    bottom: y + box.y,
    top: y + box.y + box.height,
  };
}

/**
 * Finds the part of the arena a fighter's body covers.
 *
 * @param fighter - The fighter.
 * @returns The area that can be hit.
 */
export function getBody(fighter: Fighter): Area {
  if (fighter.mode === "launched") return place(fighter, BODY.air);
  if (fighter.mode === "down") return place(fighter, BODY.lying);
  if (fighter.y > 0) return place(fighter, BODY.air);
  return place(fighter, fighter.isLow ? BODY.low : BODY.standing);
}

/**
 * Finds the part of the arena an attack covers right now.
 *
 * @param fighter - The attacker.
 * @returns The area that hits, or null when the attack cannot hit now.
 */
export function getStrike(fighter: Fighter): Area | null {
  if (fighter.mode !== "attack" || !fighter.moveId) return null;
  const move = getMove(fighter.heroId, fighter.moveId);
  const isActive = fighter.age >= move.startup && fighter.age < move.startup + move.active;
  return isActive && !move.shot ? place(fighter, move.box) : null;
}

/**
 * Finds the part of the arena a shot covers.
 *
 * @param shot - The shot.
 * @returns The area that hits.
 */
export function getShotArea({ x, data }: Shot): Area {
  return {
    left: x - data.width / 2,
    right: x + data.width / 2,
    bottom: data.altitude - data.height / 2,
    top: data.altitude + data.height / 2,
  };
}
