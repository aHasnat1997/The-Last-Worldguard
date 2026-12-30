import { CHARACTERS, IMPACTS } from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { MOTION, TIMING } from "../engine/constants";
import { createFighter } from "../engine/fighter";
import { getMove } from "../engine/moves";
import type { Fighter, MoveId } from "../engine/types";

import { createClipPlayer } from "./clip-player";
import { READY } from "./poses";
import { toChannels } from "./springs";

const { animations } = CHARACTERS.ronjoy;
const BODY = toChannels(READY);

/**
 * Creates a player and a function that shows one moment.
 *
 * @returns Both.
 */
function setup() {
  const player = createClipPlayer(animations);
  const show = (changes: Partial<Fighter>, steps = 1, distance = 0, alone = 0, isBeaten = false) =>
    player.update(
      { ...createFighter("ronjoy", "left"), ...changes },
      { clock: 0, steps, ahead: 0, alone, isBeaten },
      distance,
      BODY,
    );
  return { player, show };
}
const jab = (age: number, freeze = 0): Partial<Fighter> => ({
  mode: "attack",
  moveId: "lightPunch",
  age,
  freeze,
});
const getTypes = (moment: ReturnType<ReturnType<typeof setup>["show"]>) =>
  moment.events.map(({ type }) => type);

const getLean = (name: "heavy_hit" | "get_up") => animations[name].frames.at(-1)?.lean ?? 0;

describe("createClipPlayer", () => {
  it("plays the animation of each state", () => {
    const { show } = setup();
    expect(show({ mode: "stand", age: 1 }).name).toBe("idle");
    expect(show({ mode: "walk", age: 1 }, 1, 9).name).toBe("walk_forward");
    expect(show(jab(1)).name).toBe("attack_light");
    expect(show({ mode: "attack", moveId: "heavyKick", age: 1 }).name).toBe("attack_high_kick");
    expect(show({ mode: "retreat", age: 1 }, 1, -9).name).toBe("walk_backward");
    expect(show({ mode: "guard", age: 0, stun: 18 }).name).toBe("block_reaction");
    expect(show({ mode: "guard", age: 0, stun: 18, isLow: true }).name).toBe("crouch_block");
    expect(show({ mode: "victory", age: 1 }).name).toBe("victory");
    expect(show({ mode: "stand", age: 1 }, 1, 0, 0, true).name).toBe("defeat");
  });

  it("shows the impact at once when the hit lands, and holds it", () => {
    const { player, show } = setup();
    for (let age = 1; age <= 4; age += 1) show(jab(age));
    player.hold(IMPACTS.light.hitStop);
    const impact = show(jab(5, 5));
    expect(getTypes(impact)).toEqual(["attack_start", "impact"]);
    expect(impact.pose.frontStretch).toBeCloseTo(1.16);
    const held = show(jab(5, 4));
    expect(held.pose).toEqual(impact.pose);
    expect(getTypes(held)).toEqual([]);
  });

  it("agrees with the rules again soon after a hit", () => {
    const { player, show } = setup();
    for (let age = 1; age <= 4; age += 1) show(jab(age));
    player.hold(IMPACTS.light.hitStop);
    for (let freeze = 5; freeze > 0; freeze -= 1) show(jab(5, freeze));
    let last = show(jab(6));
    for (let age = 7; age <= 17; age += 1) last = show(jab(age));
    const { show: showOther } = setup();
    let other = showOther(jab(1));
    for (let age = 2; age <= 17; age += 1) other = showOther(jab(age));
    expect(last.pose.lean).toBeCloseTo(other.pose.lean, 0);
  });

  it("drops the rest of an attack that is interrupted", () => {
    const { player, show } = setup();
    show(jab(1));
    show(jab(2));
    player.hit("light");
    const hurt = show({ mode: "hurt", age: 0, stun: 17, freeze: 5 });
    expect(hurt.name).toBe("hit_reaction");
    expect(getTypes(hurt)).toEqual(["hit"]);
    expect(getTypes(show(jab(1)))).toEqual(["anticipation_start"]);
  });

  it("starts the reaction again when a second blow follows", () => {
    const { player, show } = setup();
    player.hit("light");
    show({ mode: "hurt", age: 0, stun: 17 });
    show({ mode: "hurt", age: 8, stun: 9 }, 8);
    player.hit("light");
    expect(show({ mode: "hurt", age: 0, stun: 17 }).isNew).toBe(true);
  });

  it("answers each blow as strongly as the rules say", () => {
    const { player, show } = setup();
    player.hit("heavy");
    expect(show({ mode: "hurt", age: 0, stun: 24 }).name).toBe("heavy_hit");
    player.hit("power");
    expect(show({ mode: "hurt", age: 0, stun: 36 }).name).toBe("knockback");
    player.hit("light");
    expect(show({ mode: "hurt", age: 0, stun: 17, isLow: true }).name).toBe("crouch_hit");
  });

  it("ends a reaction together with the stun", () => {
    const { player, show } = setup();
    player.hit("heavy");
    const seen = new Set<string>();
    let moment = show({ mode: "hurt", age: 0, stun: 24 });
    for (let age = 1; age <= 24; age += 1) {
      moment = show({ mode: "hurt", age, stun: 24 - age });
      for (const type of getTypes(moment)) seen.add(type);
    }
    expect(seen).toContain("peak");
    expect(Math.abs(moment.pose.lean - getLean("heavy_hit"))).toBeLessThan(3);
  });

  it("walks backwards when the fighter does", () => {
    const { show } = setup();
    const { stride = 0, frames } = animations.walk_backward;
    expect(stride).toBeLessThan(0);
    const first = show({ mode: "retreat", age: 1 }, 1, 0).pose;
    const next = show({ mode: "retreat", age: 2 }, 1, stride).pose;
    expect(next.backX).toBeCloseTo(first.backX);
    const part = show({ mode: "retreat", age: 3 }, 1, stride / frames.length).pose;
    expect(part.backX).not.toBeCloseTo(first.backX);
  });

  /**
   * Throws a fighter up and lets them fall.
   *
   * @param health - What is left after the blow.
   * @param speed - The speed upwards.
   * @param bounceAt - The step in which another hit lifts the body again.
   * @returns What was shown, from the blow until the body lies still.
   */
  const fall = (health: number, speed: number, bounceAt?: number) => {
    const { player, show } = setup();
    player.hit("power");
    const seen: ReturnType<typeof show>[] = [];
    let [y, vy, age] = [0, speed, 0];
    do {
      if (seen.length === bounceAt) {
        player.hit("heavy");
        [vy, age] = [9, 0];
      }
      seen.push(show({ mode: "launched", age, y, vy, health }));
      y += vy;
      vy -= MOTION.gravity;
      age += 1;
    } while (y > 0);
    const flight = seen.length;
    for (let down = 0; down < TIMING.down; down += 1) {
      seen.push(show({ mode: "down", age: down, health }));
    }
    return { seen, flight };
  };

  it.each([
    [40, 15, "knockdown"],
    [40, 21, "knockdown"],
    [0, 15, "death"],
  ])("touches the ground when the body does, with %i health at speed %i", (health, speed, name) => {
    const { seen, flight } = fall(health, speed);
    expect(new Set(seen.map((moment) => moment.name))).toEqual(new Set([name]));
    const contact = seen.findIndex((moment) => getTypes(moment).includes("ground_contact"));
    expect(contact).toBe(flight);
  });

  it("keeps falling when another blow lifts the body again", () => {
    const { seen } = fall(40, 15, 20);
    const contacts = seen.flatMap(getTypes).filter((type) => type === "ground_contact");
    expect(contacts).toHaveLength(1);
    // Only the first moment begins something new.
    expect(seen.slice(1, 40).some(({ isNew }) => isNew)).toBe(false);
  });

  it("gets up in the time the rules allow", () => {
    const { show } = setup();
    let moment = show({ mode: "rise", age: 0 });
    for (let age = 1; age <= TIMING.rise; age += 1) moment = show({ mode: "rise", age });
    expect(moment.name).toBe("get_up");
    expect(Math.abs(moment.pose.lean - getLean("get_up"))).toBeLessThan(3);
  });

  it("absorbs a landing, and only once", () => {
    const { player, show } = setup();
    show({ mode: "jump", age: 40, vy: -19, y: 9 });
    player.land();
    const landing = show({ mode: "stand", age: 0 });
    expect(landing.name).toBe("landing");
    expect(getTypes(landing)).toContain("ground_contact");
    expect(show({ mode: "walk", age: 0 }, 1, 4).name).toBe("walk_forward");
    expect(show({ mode: "stand", age: 0 }).name).toBe("idle");
    player.land();
    for (let age = 0; age < 30; age += 1) show({ mode: "stand", age });
    expect(show({ mode: "stand", age: 30 }).name).toBe("idle");
  });

  it("breathes while crouching, without rising", () => {
    const { show } = setup();
    const poses = Array.from({ length: 200 }, (_, age) => show({ mode: "crouch", age }).pose);
    const still = poses.slice(40).map(({ hipY }) => hipY);
    const move = Math.max(...still) - Math.min(...still);
    expect(move).toBeGreaterThan(4);
    expect(move).toBeLessThan(12);
  });

  it("goes on moving after a victory", () => {
    const { show } = setup();
    for (let age = 0; age < 200; age += 1) show({ mode: "victory", age });
    const poses = Array.from({ length: 30 }, (_, index) => show({ mode: "victory", age: 200 + index }).pose);
    expect(new Set(poses.map(({ lean }) => lean.toFixed(1))).size).toBeGreaterThan(3);
  });

  it("stands still when no time passes", () => {
    const { show } = setup();
    const first = show({ mode: "stand", age: 9 }, 5);
    expect(show({ mode: "stand", age: 9 }, 0).pose).toEqual(first.pose);
  });

  /**
   * Plays an attack and notes when its moments are shown.
   *
   * @param moveId - The attack.
   * @param change - What the rules change at some age.
   * @returns The age at which each moment was shown.
   */
  const watch = (moveId: MoveId, change: (age: number) => Partial<Fighter> = () => ({})) => {
    const { show } = setup();
    const seen = new Map<string, number>();
    const note = (moment: ReturnType<typeof show>, age: number) => {
      for (const type of getTypes(moment)) seen.set(type, age);
    };
    const attack = { mode: "attack", moveId } as const;
    if (moveId === "super") {
      for (let alone = 1; alone <= TIMING.superFreeze; alone += 1) {
        note(show({ ...attack, age: 0 }, 1, 0, alone), 0);
      }
    }
    const { startup, active, recovery } = getMove("ronjoy", moveId);
    for (let age = 1; age <= startup + active + recovery; age += 1) {
      note(show({ ...attack, age, ...change(age) }), age);
    }
    return seen;
  };

  it("roars while a super move stops the time, and slams when it connects", () => {
    const { travel } = getMove("ronjoy", "super");
    const landedAt = (travel?.from ?? 0) + 6;
    const seen = watch("super", (age) => (age >= landedAt ? { landed: 1, landedAt } : {}));
    expect(seen.get("roar")).toBe(0);
    expect(Math.abs((seen.get("impact") ?? 0) - landedAt)).toBeLessThanOrEqual(1);
  });

  it("slams at the end of the way when a super move misses", () => {
    const { startup, active } = getMove("ronjoy", "super");
    const down = watch("super").get("impact") ?? 0;
    expect(Math.abs(down - startup - active)).toBeLessThanOrEqual(1);
  });

  it("touches the ground when the rules do", () => {
    const { travel } = getMove("ronjoy", "rising");
    const { from = 0, lift = 0 } = travel ?? {};
    const landing = from + (2 * lift) / MOTION.gravity;
    const seen = watch("rising").get("ground_contact") ?? 0;
    expect(Math.abs(seen - landing)).toBeLessThanOrEqual(2);
  });

  it("releases a shot when the rules create it", () => {
    const { startup } = getMove("ronjoy", "shot");
    const seen = watch("shot").get("projectile_spawn") ?? 0;
    expect(Math.abs(seen - startup)).toBeLessThanOrEqual(1);
  });
});
