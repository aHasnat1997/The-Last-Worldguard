/**
 * Copies the poses the package uses out of the reference bundle, without the
 * parts that belong to the reference fighter. Run it after changing `CLIPS`:
 * `bun run --filter @The-Last-Worldguard/characters build:motion`.
 */
import type { AnimationEvent, AnimationName } from "../src/types";
import type { SourceClip, SourcePose } from "../src/shared/motion/source-clip";

const REFERENCE = new URL("../../../resources/animation-reference/metadata/", import.meta.url);
const OUTPUT = new URL("../src/shared/motion/clips.json", import.meta.url);
const CLIPS: readonly AnimationName[] = [
  "idle",
  "idle_combat",
  "walk_forward",
  "walk_backward",
  "run",
  "dash",
  "crouch",
  "jump_start",
  "jump_air",
  "landing",
  "attack_light",
  "attack_combo_02",
  "attack_combo_03",
  "attack_heavy",
  "uppercut",
  "special_attack",
  "ultimate_attack",
  "block",
  "block_reaction",
  "hit_reaction",
  "heavy_hit",
  "knockback",
  "knockdown",
  "get_up",
  "victory",
  "defeat",
  "death",
];
/**
 * Animations that go on for as long as their state lasts: their last picture,
 * and the one from which they repeat. In these pictures the fighter breathes.
 */
const REPEATS: Partial<Readonly<Record<AnimationName, { last: number; from: number }>>> = {
  victory: { last: 12, from: 8 },
  defeat: { last: 11, from: 8 },
};
/** The rules of the game decide when nothing can hit a fighter, not the pictures. */
const RULES = "invulnerable";
const FIELDS: readonly (keyof SourcePose)[] = [
  "px", "ph", "lean", "cu", "st", "yaw", "shr", "head",
  "a1", "a2", "as", "b1", "b2", "bs",
  "nx", "ny", "na", "fx", "fy", "fa",
];
/** The bundle gives speeds in pixels of its sheets, but poses in units of its rig. */
const PIXELS_PER_UNIT = 135 / 158;

interface ReferenceAnimation {
  /** Pictures in a second. */
  fps: number;
  /** Whether it repeats. */
  loop: boolean;
  /** Its poses. */
  frames: { pose: SourcePose }[];
  /** Its moments. */
  events: AnimationEvent[];
}

const poses = (await Bun.file(new URL("poses.json", REFERENCE)).json()) as {
  animations: Record<string, ReferenceAnimation>;
};
const sheets = (await Bun.file(new URL("animations.json", REFERENCE)).json()) as Record<
  string,
  { suggestedMoveSpeed?: number }
>;

const clips = CLIPS.map((name): [AnimationName, SourceClip] => {
  const animation = poses.animations[name];
  if (!animation) throw new Error(`The reference has no animation ${name}.`);
  const { fps, loop, frames, events } = animation;
  const speed = sheets[name]?.suggestedMoveSpeed;
  const repeat = REPEATS[name];
  const stride = speed && Math.round((speed * frames.length) / fps / PIXELS_PER_UNIT);
  return [
    name,
    {
      fps,
      loop,
      ...(stride && { stride }),
      ...(repeat && { repeatFrom: repeat.from }),
      events: events.filter(({ type }) => !type.startsWith(RULES)),
      frames: frames.slice(0, repeat && repeat.last + 1).map(
        ({ pose }) => Object.fromEntries(FIELDS.map((field) => [field, pose[field]])) as SourcePose & Record<string, number>,
      ),
    },
  ];
});
// One pose in each line, so that changes are easy to read.
const text = JSON.stringify(Object.fromEntries(clips), null, 1).replace(
  /\{\s+"px"[^}]+\}/g,
  (pose) => pose.replace(/\s+/g, " "),
);
await Bun.write(OUTPUT, `${text}\n`);
