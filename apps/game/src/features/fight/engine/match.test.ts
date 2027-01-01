import { describe, expect, it } from "vitest";

import { HERO_IDS } from "@/lib/data/heroes";

import { ARENA, FULL, TIMING } from "./constants";
import { HERO_KITS } from "./hero-kits";
import { NO_CONTROLS } from "./input";
import { createMatch, stepMatch, type Match } from "./match";
import { getLength, getMove } from "./moves";
import type { Control, FightEvent } from "./types";

/**
 * Starts a fight whose opponent stands still.
 *
 * @param distance - Pixels between the fighters.
 * @returns The fight.
 */
function startFight(distance = 150): Match {
  const match = createMatch({ heroes: { left: "gorath", right: "himani" }, skill: 0, seed: 1 });
  match.phase = "fight";
  match.brain.plan = [{ hold: [], steps: Infinity }];
  match.fighters.right.x = match.fighters.left.x + distance;
  return match;
}

/**
 * Holds controls for some steps and collects what happens.
 *
 * @param match - The fight.
 * @param controls - What the player holds.
 * @param steps - How long.
 * @returns What happened.
 */
function hold(match: Match, controls: Control[], steps: number): FightEvent[] {
  const held = { ...NO_CONTROLS };
  for (const control of controls) held[control] = true;
  return Array.from({ length: steps }, () => stepMatch(match, held)).flat();
}

const types = (events: FightEvent[]) => events.map(({ type }) => type);

describe("moving", () => {
  it("walks, and never leaves the arena or passes through the opponent", () => {
    const match = startFight(400);
    const { left, right } = match.fighters;
    const start = left.x;
    hold(match, ["right"], 10);
    expect(left.x).toBeCloseTo(start + 10 * HERO_KITS.gorath.stats.walk);
    hold(match, ["right"], 600);
    expect(left.x).toBeLessThan(right.x);
    expect(right.x).toBeLessThanOrEqual(ARENA.width - ARENA.wall);
  });

  it("jumps and lands again", () => {
    const match = startFight(400);
    expect(types(hold(match, ["up"], 1))).toContain("jump");
    hold(match, [], 15);
    expect(match.fighters.left.y).toBeGreaterThan(100);
    expect(types(hold(match, [], 60))).toContain("land");
    expect(match.fighters.left).toMatchObject({ y: 0, mode: "stand" });
  });

  it("dashes after a double tap", () => {
    const match = startFight(400);
    hold(match, ["right"], 2);
    hold(match, [], 2);
    expect(types(hold(match, ["right"], 2))).toContain("dash");
  });
});

describe("hitting", () => {
  it("takes health, stuns and builds power", () => {
    const match = startFight();
    expect(types(hold(match, ["lightPunch"], 12))).toContain("hit");
    expect(match.fighters.right.health).toBeLessThan(FULL);
    expect(match.fighters.right.mode).toBe("hurt");
    expect(match.fighters.left.power).toBeGreaterThan(0);
  });

  it("does nothing out of reach, and hits only once", () => {
    const far = startFight(500);
    expect(types(hold(far, ["heavyPunch"], 60))).not.toContain("hit");
    const near = startFight();
    const hits = types(hold(near, ["heavyPunch"], 60)).filter((type) => type === "hit");
    expect(hits).toHaveLength(1);
  });

  it("is stopped by holding back, but a low attack needs a low guard", () => {
    const guarded = startFight();
    guarded.brain.plan = [{ hold: ["away"], steps: Infinity }];
    expect(types(hold(guarded, ["lightPunch"], 14))).toContain("guard");
    expect(guarded.fighters.right.health).toBe(FULL);

    const swept = startFight();
    swept.brain.plan = [{ hold: ["away"], steps: Infinity }];
    expect(types(hold(swept, ["down", "heavyKick"], 30))).toContain("hit");
  });

  it("throws an opponent who guards", () => {
    const match = startFight(130);
    match.brain.plan = [{ hold: ["away", "down"], steps: Infinity }];
    hold(match, ["lightPunch", "lightKick"], 20);
    expect(match.fighters.right.mode).toBe("launched");
  });

  it("links attacks into a combo with less damage for each hit", () => {
    const match = startFight();
    hold(match, ["lightPunch"], 12);
    hold(match, [], 2);
    hold(match, ["heavyPunch"], 12);
    hold(match, [], 6);
    const { right } = match.fighters;
    expect(right.comboTaken).toBe(2);
    const full = getMove("gorath", "lightPunch").damage + getMove("gorath", "heavyPunch").damage;
    expect(FULL - right.health).toBeLessThan(full);
  });
});

describe("chains", () => {
  it("goes from the ground into the air and back with one button", () => {
    const match = startFight(130);
    const events: FightEvent[] = [];
    for (let tap = 0; tap < 16; tap += 1) {
      events.push(...hold(match, ["lightPunch"], 2), ...hold(match, [], 6));
    }
    const moves = events.flatMap((event) => (event.type === "swing" ? [event.moveId] : []));
    expect(moves.slice(0, 7)).toEqual([
      "lightPunch",
      "lightKick",
      "heavyPunch",
      "uppercut",
      "airPunch",
      "airKick",
      "airSlam",
    ]);
    expect(types(events).filter((type) => type === "hit")).toHaveLength(7);
    const floor = events.find((event) => event.type === "floor");
    expect(floor?.speed).toBeGreaterThan(20);
  });

  it("does not go on when the first attack misses", () => {
    const match = startFight(500);
    const events = [...hold(match, ["lightPunch"], 2), ...hold(match, [], 6)];
    events.push(...hold(match, ["lightPunch"], 2), ...hold(match, [], 20));
    const moves = events.flatMap((event) => (event.type === "swing" ? [event.moveId] : []));
    expect(new Set(moves)).toEqual(new Set(["lightPunch"]));
  });
});

describe("powers", () => {
  it.each([
    ["shot", [["down"], ["down", "right"], ["right", "lightPunch"]]],
    ["rising", [["right"], ["down"], ["down", "right", "lightPunch"]]],
    ["rush", [["down"], ["down", "left"], ["left", "lightKick"]]],
    ["shot", [["power"]]],
    ["rising", [["down", "power"]]],
    ["rush", [["right", "power"]]],
  ] as const)("starts the %s with its motion or shortcut", (moveId, motion) => {
    const match = startFight(500);
    for (const controls of motion) hold(match, [...controls], 3);
    expect(match.fighters.left.moveId).toBe(moveId);
  });

  it("sends a shot that hits from far away", () => {
    const match = startFight(600);
    const events = hold(match, ["power"], 90);
    expect(types(events)).toEqual(expect.arrayContaining(["shot", "hit", "shotEnd"]));
  });

  it("needs full power for the super, and then uses all of it", () => {
    const match = startFight(200);
    hold(match, ["lightPunch", "heavyPunch"], 3);
    expect(match.fighters.left.moveId).not.toBe("super");
    hold(match, [], 90);
    match.fighters.left.power = FULL;
    match.fighters.right.x = match.fighters.left.x + 250;
    const health = match.fighters.right.health;
    expect(types(hold(match, ["lightPunch", "heavyPunch"], 2))).toContain("super");
    hold(match, [], TIMING.superFreeze + getLength(getMove("gorath", "super")));
    expect(match.fighters.right.health).toBeLessThan(health - 25);
    expect(match.fighters.left.power).toBe(0);
  });
});

describe("rounds", () => {
  /**
   * Ends the current round with a jab.
   *
   * @param match - The fight.
   * @param loser - Who is knocked out.
   */
  const knockOut = (match: Match, loser: "left" | "right") => {
    while (match.phase !== "fight") hold(match, [], 1);
    match.fighters[loser].health = 0;
    hold(match, [], 1);
    hold(match, [], TIMING.knockout);
  };

  it("ends the fight after two rounds won", () => {
    const match = startFight();
    knockOut(match, "right");
    expect(match).toMatchObject({ round: 2, phase: "intro" });
    knockOut(match, "right");
    expect(match).toMatchObject({ phase: "over", outcome: "won" });
  });

  it("adds a sudden death round after one win each", () => {
    const match = startFight();
    knockOut(match, "right");
    knockOut(match, "left");
    expect(match.round).toBe(3);
    expect(match.fighters.left.health).toBeLessThan(FULL);
    knockOut(match, "left");
    expect(match.outcome).toBe("lost");
  });

  it("gives the round to the healthier fighter when time runs out", () => {
    const match = startFight(500);
    match.fighters.left.health = 40;
    match.time = 1;
    hold(match, [], 1);
    expect(match.roundWinner).toBe("right");
  });
});

describe("the computer opponent", () => {
  it.each(HERO_IDS)("fights %s to the end", (hero) => {
    const match = createMatch({ heroes: { left: "gorath", right: hero }, skill: 0.6, seed: 7 });
    const events: FightEvent[] = [];
    for (let step = 0; step < 30_000 && match.phase !== "over"; step += 1) {
      events.push(...stepMatch(match, NO_CONTROLS));
      for (const { x, y, health } of Object.values(match.fighters)) {
        expect(x).toBeGreaterThanOrEqual(ARENA.wall);
        expect(x).toBeLessThanOrEqual(ARENA.width - ARENA.wall);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(health).toBeGreaterThanOrEqual(0);
      }
    }
    expect(match.outcome).toBe("lost");
    expect(types(events)).toEqual(expect.arrayContaining(["hit", "power", "ko", "bell"]));
  });
});
