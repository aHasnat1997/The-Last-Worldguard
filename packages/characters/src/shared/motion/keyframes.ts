import type { AnimationEventType } from "../../types";
import type { SourceClip, SourcePose } from "./source-clip";

/** A picture and what changes since the last key. Everything else stays. */
export type Key = readonly [frame: number, changes: Partial<SourcePose>];

/** An animation described by its important poses. */
export interface KeyedClip {
  /** The first pose. */
  from: SourcePose;
  /** The important poses, in order. The last one ends the animation. */
  keys: readonly Key[];
  /** What happens at which picture. */
  events: Partial<Readonly<Record<AnimationEventType, number>>>;
}

/** Same speed as the attacks of the reference. The game stretches them to its own timing. */
const FPS = 18;
const FIELDS = [
  "px", "ph", "lean", "cu", "st", "yaw", "shr", "head",
  "a1", "a2", "as", "b1", "b2", "bs",
  "nx", "ny", "na", "fx", "fy", "fa",
] as const satisfies readonly (keyof SourcePose)[];

/**
 * Fills the pictures between the important poses.
 *
 * @param clip - The important poses.
 * @returns The whole animation.
 */
export function fillFrames({ from, keys, events }: KeyedClip): SourceClip {
  const frames: SourcePose[] = [from];
  let last = from;
  for (const [frame, changes] of keys) {
    const next = { ...last, ...changes };
    const start = frames.length - 1;
    for (let index = start + 1; index <= frame; index += 1) {
      const share = (index - start) / (frame - start);
      const pose = { ...next };
      for (const field of FIELDS) pose[field] = last[field] + (next[field] - last[field]) * share;
      frames.push(pose);
    }
    last = next;
  }
  const list = Object.entries(events) as [AnimationEventType, number][];
  return {
    fps: FPS,
    loop: false,
    frames,
    events: list.map(([type, frame]) => ({ type, frame })).sort((a, b) => a.frame - b.frame),
  };
}
