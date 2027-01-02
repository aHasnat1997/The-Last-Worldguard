import { describe, expect, it, vi } from "vitest";

import type { FightLink } from "@/lib/online/fight-link";

import { NO_CONTROLS } from "./input";
import { createMatch, stepMatch } from "./match";
import { decodeControls, encodeControls, getChecksum } from "./messages";
import { createRollback } from "./rollback";
import { takeSnapshot, restoreSnapshot } from "./snapshot";
import type { Control, Controls } from "./types";

const CONTROLS = Object.keys(NO_CONTROLS) as Control[];

// Repeatable numbers from 0 to 1.
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

// Somebody who presses something else every few steps.
function createPlayer(seed: number): () => Controls {
  const random = createRandom(seed);
  let held: Controls = NO_CONTROLS;
  return () => {
    if (random() < 0.2) {
      held = Object.fromEntries(CONTROLS.map((control) => [control, random() < 0.25])) as Controls;
    }
    return held;
  };
}

/** How a connection behaves. Times are in pictures, of which there are 60 in a second. */
interface Wire {
  /** The way from one device to the other. */
  way: number;
  /** How much longer some messages take. */
  jitter: number;
  /** The share of messages that are lost and sent again. */
  loss?: number;
  /** Pictures by which the second device starts later. */
  late?: number;
}

// Two devices that play against each other over a connection.
function connectDevices({ way, jitter, loss = 0, late = 0 }: Wire, cheat = 0) {
  const random = createRandom(7);
  let clock = 0;
  let mail: { at: number; to: 0 | 1; deliver: (link: FightLink) => void }[] = [];
  const createLink = (): FightLink => ({ hasStarted: true, steps: [], ahead: 0, checks: new Map() });
  const links = [createLink(), createLink()] as const;
  const onBroken = vi.fn();
  const devices = ([0, 1] as const).map((index) => {
    const match = createMatch({ heroes: { left: "orun", right: "timir" }, skill: 0.5, seed: index });
    let last = 0;
    const post = (deliver: (link: FightLink) => void) => {
      // Each half of the way notices a loss after going there and back, which is the whole way.
      const again = random() < loss ? way : 0;
      // Later messages never overtake earlier ones, so a lost one holds up all.
      last = Math.max(last, clock + way + again + Math.floor(random() * jitter));
      mail.push({ at: last, to: index === 0 ? 1 : 0, deliver });
    };
    const rollback = createRollback({
      match,
      side: index === 0 ? "left" : "right",
      latency: (way * 1000) / 60,
      link: links[index],
      sample: createPlayer(index + 1),
      sendSteps: (steps, ahead) =>
        post((link) => {
          link.steps.push(...steps);
          link.ahead = ahead;
        }),
      sendCheck: (step, sum) => post((link) => link.checks.set(step, sum)),
      onBroken,
    });
    const names: string[] = [];
    return { match, rollback, steps: 0, names };
  });
  const run = (time: number) => {
    for (const end = clock + time; clock < end; clock += 1) {
      for (const { at, to, deliver } of mail) if (at <= clock) deliver(links[to]);
      mail = mail.filter(({ at }) => at > clock);
      for (const [index, device] of devices.entries()) {
        if (index === 1 && clock < late) continue;
        const controls = device.rollback.read();
        if (!controls) continue;
        const events = device.rollback.settle(stepMatch(device.match, controls.left, controls.right));
        device.names.push(...events.map(({ type }) => type));
        device.steps += 1;
        if (index === 1 && cheat > 0 && device.steps > cheat) device.match.fighters.left.power = 77;
      }
    }
  };
  return { devices, run, onBroken };
}

const WIRES: readonly [string, Wire][] = [
  ["next door", { way: 1, jitter: 1 }],
  ["in the same region", { way: 5, jitter: 3 }],
  ["across the world", { way: 16, jitter: 3 }],
  ["across the world, with losses", { way: 16, jitter: 3, loss: 0.01 }],
  ["across the world, starting late", { way: 16, jitter: 2, late: 20 }],
];

describe("messages", () => {
  it("packs every control and back", () => {
    const player = createPlayer(3);
    for (let count = 0; count < 200; count += 1) {
      const controls = player();
      expect(decodeControls(encodeControls(controls))).toEqual(controls);
    }
  });
});

describe("snapshots", () => {
  it("brings back a moment from which everything happens exactly as before", () => {
    const match = createMatch({ heroes: { left: "kallista", right: "himani" }, skill: 0.5, seed: 1 });
    const play = (steps: number, seed: number) => {
      const [left, right] = [createPlayer(seed), createPlayer(seed + 1)];
      for (let step = 0; step < steps; step += 1) stepMatch(match, left(), right());
    };
    play(400, 5);
    const moment = takeSnapshot(match);
    for (let round = 0; round < 2; round += 1) {
      play(300, 9);
      const end = getChecksum(match);
      restoreSnapshot(match, moment);
      play(300, 9);
      expect(getChecksum(match)).toBe(end);
      restoreSnapshot(match, moment);
    }
  });
});

describe("rollback", () => {
  it.each(WIRES)("shows the same whole fight on both devices %s", (_, wire) => {
    const { devices, run, onBroken } = connectDevices(wire);
    run(15_000);
    const [left, right] = devices;
    expect(left?.match.outcome).not.toBeNull();
    expect(right?.match.outcome).toBe(left?.match.outcome);
    expect(right && getChecksum(right.match)).toBe(left && getChecksum(left.match));
    expect(onBroken).not.toHaveBeenCalled();
  });

  it.each(WIRES)("plays at full speed %s", (_, wire) => {
    const { devices, run } = connectDevices(wire);
    run(300);
    const before = devices.map(({ steps }) => steps);
    run(1200);
    for (const [index, { steps }] of devices.entries()) {
      expect(steps - (before[index] ?? 0)).toBeGreaterThan(1200 * 0.96);
    }
  });

  it("brings a device that started late to the same step", () => {
    const { devices, run } = connectDevices({ way: 10, jitter: 2, late: 18 });
    run(1200);
    const [left = 0, right = 0] = devices.map(({ steps }) => steps);
    expect(Math.abs(left - right)).toBeLessThanOrEqual(3);
  });

  it("shows about as many hits as there are, although it guesses", () => {
    const count = (wire: Wire) => {
      const { devices, run } = connectDevices(wire);
      run(2000);
      return devices[0]?.names.filter((name) => name === "hit").length ?? 0;
    };
    const near = count({ way: 1, jitter: 1 });
    expect(near).toBeGreaterThan(10);
    expect(Math.abs(count({ way: 16, jitter: 3 }) - near)).toBeLessThan(near * 0.35);
  });

  it("notices when the fights differ", () => {
    const { run, onBroken } = connectDevices({ way: 3, jitter: 2 }, 300);
    run(900);
    expect(onBroken).toHaveBeenCalled();
  });
});
