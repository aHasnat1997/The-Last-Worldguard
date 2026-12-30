import { CHARACTERS } from "@The-Last-Worldguard/characters";
import { describe, expect, it } from "vitest";

import { createClip, getFrameAt, getPassedEvents, sampleClip } from "./clip";
import { CHANNELS } from "./springs";

const { animations, rig } = CHARACTERS.ronjoy;
const FEET = [
  { x: "frontX", lift: "frontLift", pitch: "frontPitch" },
  { x: "backX", lift: "backLift", pitch: "backPitch" },
] as const;

describe("sampleClip", () => {
  it("joins the end of a loop to its start", () => {
    for (const name of ["idle", "walk_forward"] as const) {
      const clip = createClip(animations[name]);
      const count = clip.frames.length;
      const end = sampleClip(clip, count - 0.001);
      const start = sampleClip(clip, 0);
      for (const channel of CHANNELS) expect(end[channel]).toBeCloseTo(start[channel], 0);
    }
  });

  it("keeps a standing foot in place while the body walks past", () => {
    const clip = createClip(animations.walk_forward);
    const { frames, stride = 0 } = clip;
    for (const { x, lift, pitch } of FEET) {
      const flat = frames.flatMap((frame, index) =>
        Math.abs(frame[pitch]) < 0.01 && Math.abs(frame[lift]) < 0.01 ? [index] : [],
      );
      expect(flat.length).toBeGreaterThan(3);
      const places = flat.map((index) => (frames[index]?.[x] ?? 0) + (index / frames.length) * stride);
      // Less than half a pixel on the stage.
      expect(Math.max(...places) - Math.min(...places)).toBeLessThan(1.7);
    }
  });

  it("ends an attack close to the pose it started from", () => {
    const strike = createClip(animations.attack_light);
    const idle = sampleClip(createClip(animations.idle), 0);
    expect(Math.abs(sampleClip(strike, 0).hipX - idle.hipX)).toBeLessThan(1);
    expect(Math.abs(sampleClip(strike, 7).lean - idle.lean)).toBeLessThan(5);
  });
});

describe("the feet of every animation", () => {
  it("never sink into the ground", () => {
    const { ankles, ground, pelvis } = rig.spec;
    for (const animation of Object.values(animations)) {
      for (const { frontFoot, backFoot, hip, spin } of animation.frames) {
        const body = (spin * Math.PI) / 180;
        for (const [foot, ankle] of [
          [frontFoot, ankles.front],
          [backFoot, ankles.back],
        ] as const) {
          // Where the ankle is after the whole body has turned around its hips.
          const across = ankle.x + foot.x - pelvis.x - hip.x;
          const down = ankle.y - foot.lift - pelvis.y - hip.y;
          const height = pelvis.y + hip.y + across * Math.sin(body) + down * Math.cos(body);
          const turn = ((spin - foot.pitch) * Math.PI) / 180;
          const depth = ground - ankle.y;
          // The lowest of heel and toes, whose distances are rounded.
          const drop = Math.max(...[-45, 55].map((x) => x * Math.sin(turn) + depth * Math.cos(turn)));
          expect(height + drop - ground).toBeLessThan(6);
        }
      }
    }
  });
});

describe("getFrameAt", () => {
  const keys = [
    { step: 5, frame: 3 },
    { step: 9, frame: 4 },
    { step: 18, frame: 7 },
  ];

  it("shows the impact in the step that hits", () => {
    expect(getFrameAt(keys, 0)).toBe(0);
    expect(getFrameAt(keys, 5)).toBe(3);
  });

  it("stretches both sides of the impact separately", () => {
    expect(getFrameAt(keys, 2.5)).toBeCloseTo(1.5);
    expect(getFrameAt(keys, 13.5)).toBeCloseTo(5.5);
    expect(getFrameAt(keys, 40)).toBe(7);
  });
});

describe("getPassedEvents", () => {
  const { events } = animations.attack_light;
  const list = (last: number, now: number) => getPassedEvents(events, last, now).map(({ type }) => type);

  it("fires the first picture when the animation starts", () => {
    expect(list(-1, 0)).toEqual(["anticipation_start"]);
  });

  it("fires everything a slow picture skipped, once and in order", () => {
    expect(list(0, 4.5)).toEqual(["attack_start", "impact", "attack_end"]);
    expect(list(4.5, 4.9)).toEqual([]);
  });
});
