import { describe, expect, it, vi } from "vitest";

import type { FightLink } from "@/lib/online/fight-link";

import { NO_CONTROLS } from "./input";
import { createLockstep, decodeControls, encodeControls, getChecksum } from "./lockstep";
import { createMatch, stepMatch } from "./match";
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

// Two devices with a slow and uneven connection between them.
function connectDevices(cheat = 0) {
  const random = createRandom(7);
  let clock = 0;
  let mail: { at: number; to: 0 | 1; deliver: (link: FightLink) => void }[] = [];
  const createLink = (): FightLink => ({ hasStarted: true, steps: [], checks: new Map() });
  const links = [createLink(), createLink()] as const;
  const onBroken = vi.fn();
  const devices = ([0, 1] as const).map((index) => {
    const match = createMatch({ heroes: { left: "orun", right: "timir" }, skill: 0.5, seed: index });
    let last = 0;
    const post = (deliver: (link: FightLink) => void) => {
      // Later messages never overtake earlier ones.
      last = Math.max(last, clock + 3 + Math.floor(random() * 6));
      mail.push({ at: last, to: index === 0 ? 1 : 0, deliver });
    };
    const lockstep = createLockstep({
      side: index === 0 ? "left" : "right",
      latency: 50,
      link: links[index],
      sample: createPlayer(index + 1),
      sendSteps: (steps) => post((link) => link.steps.push(...steps)),
      sendCheck: (step, sum) => post((link) => link.checks.set(step, sum)),
      onBroken,
    });
    return { match, lockstep, waits: 0, steps: 0 };
  });
  const run = (time: number) => {
    for (const end = clock + time; clock < end; clock += 1) {
      for (const { at, to, deliver } of mail) if (at <= clock) deliver(links[to]);
      mail = mail.filter(({ at }) => at > clock);
      for (const [index, device] of devices.entries()) {
        const controls = device.lockstep.read();
        if (!controls) {
          device.waits += 1;
          continue;
        }
        stepMatch(device.match, controls.left, controls.right);
        device.steps += 1;
        if (index === 1 && device.steps === cheat) device.match.fighters.left.health -= 1;
        device.lockstep.confirm(device.match);
      }
    }
  };
  return { devices, run, onBroken };
}

describe("lockstep", () => {
  it("packs every control and back", () => {
    const player = createPlayer(3);
    for (let count = 0; count < 200; count += 1) {
      const controls = player();
      expect(decodeControls(encodeControls(controls))).toEqual(controls);
    }
  });

  it("shows the same whole fight on both devices, whatever the connection does", () => {
    const { devices, run, onBroken } = connectDevices();
    run(15_000);
    const [left, right] = devices;
    expect(left?.match.outcome).not.toBeNull();
    expect(right?.match.outcome).toBe(left?.match.outcome);
    expect(right && getChecksum(right.match)).toBe(left && getChecksum(left.match));
    expect(onBroken).not.toHaveBeenCalled();
  });

  it("stops waiting soon, because the delay grows with the connection", () => {
    const { devices, run } = connectDevices();
    run(1200);
    const before = devices.map(({ waits }) => waits);
    run(600);
    for (const [index, { waits }] of devices.entries()) {
      expect(waits - (before[index] ?? 0)).toBeLessThan(20);
    }
  });

  it("notices when the fights differ", () => {
    const { run, onBroken } = connectDevices(300);
    run(900);
    expect(onBroken).toHaveBeenCalled();
  });
});
