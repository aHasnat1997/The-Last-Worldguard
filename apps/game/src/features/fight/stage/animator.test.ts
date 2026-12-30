import { CHARACTERS } from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { createFighter } from "../engine/fighter";
import type { Fighter } from "../engine/types";

import { createAnimator } from "./animator";

const MOMENT = { clock: 0, steps: 1, ahead: 0, alone: 0, isBeaten: false };

/**
 * Lets a fighter jump and land.
 *
 * @param heroId - Who jumps.
 * @param vx - The speed across.
 * @returns The turn of the body after every step.
 */
function jump(heroId: "surjo" | "bijoya", vx: number): number[] {
  const animator = createAnimator(CHARACTERS[heroId].animations);
  const fighter: Fighter = { ...createFighter(heroId, "left"), vx };
  const move = (mode: Fighter["mode"], length: number) =>
    Array.from({ length }, (_, age) => {
      Object.assign(fighter, { mode, age, vy: 20 - age });
      return animator.update(fighter, MOMENT, 0).pose.spin;
    });
  move("stand", 5);
  return [...move("jump", 40), ...move("stand", 20)];
}

describe("createAnimator", () => {
  it("turns only the lightest hero over, and only when jumping forwards", () => {
    expect(Math.max(...jump("bijoya", 6))).toBeCloseTo(360);
    expect(Math.max(...jump("bijoya", -6))).toBeCloseTo(0);
    expect(Math.max(...jump("surjo", 6))).toBeCloseTo(0);
  });

  it("lands from a somersault without turning again", () => {
    const landing = jump("bijoya", 6).slice(40);
    for (const spin of landing) expect(Math.abs(spin)).toBeLessThan(2);
  });
});
