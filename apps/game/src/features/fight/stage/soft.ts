import type { Grid } from "./grid";
import { clamp } from "./numbers";
import type { SoftKind, SoftSpec } from "@The-Last-Worldguard/characters";

/** How a material moves. Lengths are in units of the hero, times in steps. */
interface Material {
  /** How strongly the loosest end returns to its drawn shape in each step. */
  hold: number;
  /** Added to the speed downwards in each step. */
  weight: number;
  /** Share of the speed that is left after the air slows it. */
  air: number;
  /** Strength of the wind. */
  flutter: number;
  /** Share of its size that is left when it folds. Low values crumple. */
  fold: number;
  /** How far the free end strays from its place, as a share of the length of the loose part. */
  reach: number;
  /**
   * What spreads on the ground when a body lies on it: the loose ends, or everything.
   * Hems were drawn on the ground and stay.
   */
  spreads?: "ends" | "all";
}

const CLOTH: Material = { hold: 0.03, weight: 0.9, air: 0.93, flutter: 0.5, fold: 0.6, reach: 0.8 };

const MATERIALS: Readonly<Record<SoftKind, Material>> = {
  cloth: CLOTH,
  // Long enough to fold a lot when the hero kneels.
  cape: { ...CLOTH, fold: 0.4, spreads: "ends" },
  hair: { hold: 0.06, weight: 0.5, air: 0.92, flutter: 0.5, fold: 0.8, reach: 0.55 },
  wing: { hold: 0.09, weight: 0.1, air: 0.88, flutter: 0.8, fold: 0.3, reach: 0.45, spreads: "all" },
  crest: { hold: 0.3, weight: 0, air: 0.82, flutter: 0.3, fold: 0.85, reach: 0.3, spreads: "ends" },
  chain: { hold: 0.1, weight: 1.3, air: 0.94, flutter: 0, fold: 0.96, reach: 1.2 },
  smoke: { hold: 0.05, weight: 0, air: 0.93, flutter: 1.8, fold: 0.7, reach: 0.7 },
};
/** Rounds of pulling stretched threads back in each step. More makes stiffer cloth. */
const ROUNDS = 4;
/** Threads give this much before they pull. */
const GIVE = 1.03;
/** Points held tighter than this do not move at all. */
const FIXED = 0.97;
/** After a pause, only this many steps are made up for. */
const MAX_STEPS = 4;

/** What moves soft parts besides the body itself. */
export interface Air {
  /** Steps since the last picture. May be a fraction. */
  steps: number;
  /** How far the whole hero moved since the last picture. */
  moved: { x: number; y: number };
  /** Steps since the fight started, for the wind. */
  clock: number;
  /** Height of the ground. */
  floor: number;
}

/** Cloth, hair or a chain that moves by itself. */
export interface Soft {
  /**
   * Moves it on.
   *
   * @param points - Where the body wants the points. They are changed to where the points are.
   * @param angle - How far its joint is turned, in radians.
   * @param air - What else moves it.
   */
  update: (points: Float64Array, angle: number, air: Air) => void;
  /** Lets it hang still, for a new round. */
  rest: () => void;
}

/**
 * Finds how loose a point is: 0 is sewn to the body, 1 is the free end.
 *
 * @param spec - The soft part.
 * @param x - Position in the joint.
 * @param y - Position in the joint.
 * @returns The share.
 */
export function getLooseness({ pulls }: SoftSpec, x: number, y: number): number {
  return Math.max(
    ...pulls.map(([fromX, fromY, toX, toY]) => {
      const dx = toX - fromX;
      const dy = toY - fromY;
      return clamp(((x - fromX) * dx + (y - fromY) * dy) / (dx * dx + dy * dy), 0, 1);
    }),
  );
}

/** Two points that a thread holds together. */
interface Thread {
  /** The first point. */
  a: number;
  /** The second point. */
  b: number;
  /** Its length in the drawing. */
  length: number;
  /** Share of the correction that moves the first point. */
  share: number;
}

/**
 * Weaves the threads between the points of a picture.
 *
 * @param grid - The points.
 * @param holds - How strongly each point is held.
 * @returns The threads.
 */
function weave({ columns, rest, cells }: Grid, holds: Float64Array): Thread[] {
  const threads = new Map<string, Thread>();
  const tie = (a: number, b: number) => {
    const freeA = 1 - (holds[a] ?? 1);
    const freeB = 1 - (holds[b] ?? 1);
    if (freeA + freeB === 0) return;
    const dx = (rest[b * 2] ?? 0) - (rest[a * 2] ?? 0);
    const dy = (rest[b * 2 + 1] ?? 0) - (rest[a * 2 + 1] ?? 0);
    const thread = { a, b, length: Math.hypot(dx, dy), share: freeA / (freeA + freeB) };
    threads.set(`${String(a)}-${String(b)}`, thread);
  };
  for (const cell of cells) {
    const below = cell + columns;
    tie(cell, cell + 1);
    tie(cell, below);
    tie(cell + 1, below + 1);
    tie(below, below + 1);
    tie(cell, below + 1);
    tie(cell + 1, below);
  }
  return [...threads.values()];
}

/**
 * Creates a soft part. Every point keeps its own speed, is pulled towards the
 * drawn shape, and is tied to its neighbors, so movement of the body runs
 * through the cloth as a wave.
 *
 * @param grid - The picture.
 * @param spec - What it is made of and where it is loose.
 * @returns The soft part.
 */
export function createSoft(grid: Grid, spec: SoftSpec): Soft {
  const { hold, weight, air: drag, flutter, fold, reach, spreads } = MATERIALS[spec.kind];
  const { rest } = grid;
  const count = rest.length / 2;
  const holds = new Float64Array(count);
  const looseness = new Float64Array(count);
  for (let point = 0; point < count; point += 1) {
    const loose = getLooseness(spec, rest[point * 2] ?? 0, rest[point * 2 + 1] ?? 0);
    const pull = hold + (1 - hold) * (1 - loose) ** 2;
    looseness[point] = loose;
    holds[point] = pull > FIXED ? 1 : pull;
  }
  const span = Math.max(...spec.pulls.map(([a, b, c, d]) => Math.hypot(c - a, d - b))) * reach;
  const threads = weave(grid, holds);
  const now = new Float64Array(rest.length);
  const before = new Float64Array(rest.length);
  /** Distance from the wanted place after the last two steps, to draw moments in between. */
  const offset = new Float64Array(rest.length);
  const oldOffset = new Float64Array(rest.length);
  let isResting = true;
  let waiting = 0;
  let pending = { x: 0, y: 0 };

  const correct = () => {
    for (const { a, b, length, share } of threads) {
      const dx = (now[b * 2] ?? 0) - (now[a * 2] ?? 0);
      const dy = (now[b * 2 + 1] ?? 0) - (now[a * 2 + 1] ?? 0);
      const distance = Math.hypot(dx, dy) || Number.EPSILON;
      const wanted = clamp(distance, length * fold, length * GIVE);
      if (wanted === distance) continue;
      const change = (distance - wanted) / distance;
      now[a * 2] = (now[a * 2] ?? 0) + dx * change * share;
      now[a * 2 + 1] = (now[a * 2 + 1] ?? 0) + dy * change * share;
      now[b * 2] = (now[b * 2] ?? 0) - dx * change * (1 - share);
      now[b * 2 + 1] = (now[b * 2 + 1] ?? 0) - dy * change * (1 - share);
    }
  };

  const step = (points: Float64Array, angle: number, move: { x: number; y: number }, air: Air) => {
    // The drawing already hangs. Only a turned joint changes the way down.
    const pullX = weight * Math.sin(angle);
    const pullY = weight * (1 - Math.cos(angle));
    const advance = (index: number, wanted: number, held: number, shift: number, force: number) => {
      // The hero stays in the middle, so the world moves the other way.
      const old = now[index] ?? 0;
      const speed = old - (before[index] ?? 0);
      const next = old - shift + speed * drag + force;
      before[index] = old - shift;
      now[index] = wanted + (next - wanted) * (1 - held);
    };
    for (let point = 0; point < count; point += 1) {
      const [x, y] = [point * 2, point * 2 + 1];
      const loose = looseness[point] ?? 0;
      const held = holds[point] ?? 1;
      const wave =
        Math.sin(air.clock * 0.055 - (rest[y] ?? 0) * 0.009) +
        Math.sin(air.clock * 0.023 + (rest[x] ?? 0) * 0.01) * 0.6;
      advance(x, points[x] ?? 0, held, move.x, (pullX + wave * flutter) * loose);
      advance(y, points[y] ?? 0, held, move.y, pullY * loose);
    }
    for (let round = 0; round < ROUNDS; round += 1) correct();
    for (let point = 0; point < count; point += 1) {
      const [x, y] = [point * 2, point * 2 + 1];
      const [wantedX, wantedY] = [points[x] ?? 0, points[y] ?? 0];
      const [awayX, awayY] = [(now[x] ?? 0) - wantedX, (now[y] ?? 0) - wantedY];
      const loose = looseness[point] ?? 0;
      const share = Math.min(1, (loose * span) / (Math.hypot(awayX, awayY) || 1));
      now[x] = wantedX + awayX * share;
      // What was drawn below the ground may stay there, except what spreads.
      const firm = spreads === "ends" ? 1 - loose : Number(!spreads);
      const below = Math.max(0, wantedY - air.floor) * firm;
      now[y] = Math.min(wantedY + awayY * share, air.floor + below);
    }
  };

  return {
    rest: () => {
      isResting = true;
    },
    update: (points, angle, air) => {
      if (isResting) {
        isResting = false;
        waiting = 0;
        pending = { x: 0, y: 0 };
        now.set(points);
        before.set(points);
        offset.fill(0);
        oldOffset.fill(0);
        return;
      }
      pending = { x: pending.x + air.moved.x, y: pending.y + air.moved.y };
      waiting = Math.min(MAX_STEPS, waiting + air.steps);
      const steps = Math.floor(waiting);
      waiting -= steps;
      const move = { x: pending.x / steps, y: pending.y / steps };
      for (let index = 0; index < steps; index += 1) {
        step(points, angle, move, air);
        oldOffset.set(offset);
        for (let value = 0; value < now.length; value += 1) {
          offset[value] = (now[value] ?? 0) - (points[value] ?? 0);
        }
      }
      if (steps > 0) pending = { x: 0, y: 0 };
      for (let value = 0; value < points.length; value += 1) {
        const from = oldOffset[value] ?? 0;
        points[value] = (points[value] ?? 0) + from + ((offset[value] ?? 0) - from) * waiting;
      }
    },
  };
}
