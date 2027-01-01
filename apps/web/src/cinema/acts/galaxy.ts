import { Vector3 } from "three";

import type { SceneData } from "@/lib/scene-data";

import { Act, type ActTools, type Moment } from "../act";
import { Globe } from "../parts/globe";
import { Sky } from "../parts/sky";
import { clamp01, mix, rise } from "../timeline";

const FIRST = -9;
const STEP = 6.4;
/** How far beside the way the planets are, in turn. They must not be in the way, and not behind the text all the time. */
const SIDES = [3.3, -3.9, 4.6, -3.2, 3.5, -4.8, 3.1, -3.6, 4.4, -3.3] as const;
const HEIGHTS = [0.5, -0.8, 1.2, 0.9, -1.1, 0.3, 1.4, -0.6, -0.9, 1] as const;
const SIZES = [1.7, 1.25, 1.5, 1.05, 1.6, 1.9, 1.1, 1.5, 1.35, 1.7] as const;
/** On phones they come closer to the middle, but above and below the text. */
const TALL = { side: 0.42, height: 2.1 };
const START = 1;
/** How long it takes until the Fading has passed through a planet, as a share of the scene. */
const FADING = { start: 0.05, spread: 0.55, length: 0.25 };

/** A flight past all ten planets. In the Fading it goes backwards, and one after another goes out. */
export class GalaxyAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly sky: Sky;
  private readonly globes: readonly Globe[];
  private readonly isFading: boolean;
  private readonly aim = new Vector3();

  /**
   * Places the planets along the way.
   *
   * @param data - The planets.
   * @param tools - Loads their maps.
   */
  constructor(data: Extract<SceneData, { kind: "galaxy" }>, tools: ActTools) {
    super(tools);
    this.isFading = data.isFading;
    this.sky = data.isFading ? new Sky("#5a2018", "#241c30") : new Sky("#a8482a", "#33408a");
    this.globes = data.globes.map((art, index) => new Globe(art, SIZES[index % SIZES.length] ?? 1, tools));
    this.glow.set(data.isFading ? "#9a4a30" : "#8fa8ff");
    this.scene.add(this.sky.nebula, this.sky.stars, ...this.globes);
    this.ready = Promise.all(this.globes.map((globe) => globe.ready));
  }

  override update({ progress, time, view }: Moment): void {
    this.fitCamera(view.aspect);
    const last = FIRST - STEP * (this.globes.length - 1);
    const way = this.isFading ? 1 - progress : progress;
    const z = mix(START, last + 3, way);
    for (const [index, globe] of this.globes.entries()) {
      const side = SIDES[index % SIDES.length] ?? 0;
      const height = HEIGHTS[index % HEIGHTS.length] ?? 0;
      globe.position.set(
        side * (view.isTall ? TALL.side : 1),
        view.isTall ? Math.sign(height) * TALL.height : height,
        FIRST - STEP * index,
      );
      globe.setState({ time: time + index * 9, turn: progress * 1.5, fade: this.getFade(index, progress) });
    }
    this.sky.update(time, view.aspect, view.pointer.x * 0.04 + way * 0.5, way * 0.25);
    const swing = Math.sin(way * Math.PI * 3) * (view.isTall ? 0.25 : 0.7);
    this.camera.position.set(swing + view.pointer.x * 0.25, Math.cos(way * 5) * 0.25 - view.pointer.y * 0.2, z);
    this.aim.set(swing * 0.4, 0, z - 10);
    this.camera.lookAt(this.aim);
    this.camera.rotateZ(Math.cos(way * Math.PI * 3) * 0.05);
  }

  // The camera flies backwards, so the last planet is seen first and goes out first.
  private getFade(index: number, progress: number): number {
    if (!this.isFading) return 0;
    const order = 1 - index / Math.max(this.globes.length - 1, 1);
    const from = FADING.start + order * FADING.spread;
    return rise(from, from + FADING.length, clamp01(progress));
  }
}
