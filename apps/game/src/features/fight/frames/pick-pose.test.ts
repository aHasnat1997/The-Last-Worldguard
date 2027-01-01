import { DRAWN_HEROES } from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { createFighter } from "../engine/fighter";
import { getLength, getMove } from "../engine/moves";
import type { Fighter, MoveId } from "../engine/types";

import { pickPose, type PoseMemory } from "./pick-pose";
import { getAttackPoses } from "./pose-table";

const CALM: PoseMemory = {
  walked: 0,
  sinceLanding: Infinity,
  blow: "light",
  alone: 0,
  isBeaten: false,
  intro: null,
};
const show = (changes: Partial<Fighter>, memory: Partial<PoseMemory> = {}) =>
  pickPose({ ...createFighter("orun", "left"), ...changes }, { ...CALM, ...memory });
const MOVES: readonly MoveId[] = [
  "lightPunch",
  "heavyPunch",
  "lightKick",
  "heavyKick",
  "crouchPunch",
  "uppercut",
  "lowKick",
  "sweep",
  "airPunch",
  "airKick",
  "airSlam",
  "throw",
  "shot",
  "rising",
  "rush",
  "super",
];

describe("pickPose", () => {
  it.each(MOVES)("shows the strike of %s exactly in the step that hits", (moveId) => {
    for (const { id, style } of [
      { id: "orun", style: "storm" },
      { id: "gorath", style: "fire" },
      { id: "himani", style: "ice" },
    ] as const) {
      const attack = { heroId: id, mode: "attack", moveId } as const;
      const { startup } = getMove(id, moveId);
      const { windup, strike } = getAttackPoses(moveId, style);
      expect(windup).toContain(show({ ...attack, age: startup - 1 }));
      expect(show({ ...attack, age: startup })).toBe(strike[0]);
    }
  });

  it("has a drawing for every step of every attack", () => {
    for (const hero of Object.values(DRAWN_HEROES)) {
      for (const moveId of MOVES) {
        const length = getLength(getMove(hero.id, moveId));
        for (let age = 0; age < length; age += 1) {
          const pose = show({ heroId: hero.id, mode: "attack", moveId, age });
          expect(hero.poses.frames).toHaveProperty(pose);
        }
      }
    }
  });

  it("shows the spark of a jab only when it connects", () => {
    const jab = { mode: "attack", moveId: "lightPunch", age: 6 } as const;
    expect(show(jab)).toBe("jab_reach");
    expect(show({ ...jab, landed: 1, landedAt: 5 })).toBe("jab_hit");
  });

  it("moves the feet with the ground, not with time", () => {
    expect(show({ mode: "walk", age: 90 })).toBe("walk");
    expect(show({ mode: "walk", age: 90 }, { walked: 100 })).toBe("walk_far");
  });

  it("follows the speed of a jump and falls after an attack in the air", () => {
    expect(show({ mode: "jump", vy: 18, y: 40 })).toBe("jump_up");
    expect(show({ mode: "jump", vy: 0, y: 200 })).toBe("jump_top");
    expect(show({ mode: "attack", moveId: "rising", age: 40, y: 90, vy: -15 })).toBe("jump_fall");
  });

  it("reacts to the strength of a blow", () => {
    expect(show({ mode: "hurt" })).toBe("flinch");
    expect(show({ mode: "hurt" }, { blow: "heavy" })).toBe("flinch_hard");
    expect(show({ mode: "hurt" }, { blow: "power" })).toBe("recoil");
    expect(show({ mode: "hurt", isLow: true })).toBe("kneel");
  });

  it("stays on the ground after the last hit of a round", () => {
    expect(show({ mode: "down", age: 20 })).toBe("lying");
    expect(show({ mode: "down", age: 20, health: 0 })).toBe("beaten");
  });

  it("salutes first, and ends the celebration with its last drawing", () => {
    expect(show({}, { intro: 30 })).toBe("intro");
    expect(show({ age: 10 })).toBe("idle");
    expect(show({ mode: "victory", age: 500 })).toBe("win_7");
  });
});
