import type { SceneData } from "@/lib/scene-data";

import { Act, type ActTools, type Moment } from "../act";
import { Figure } from "../parts/figure";
import { Globe } from "../parts/globe";
import { Halo } from "../parts/halo";
import { Sky } from "../parts/sky";
import { mix, rise, swell, track } from "../timeline";

const GLOBE = { radius: 7, y: -7.2, z: -11 };
const SUN_COLOR = "#ffb866";
const HERO = { height: 2.5, z: -4.6, y: -0.55 };
const SIDE = 1.6;

/** The end: a young planet sees its first light, and somebody without a face stands there. */
export class DawnAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly sky = new Sky("#b5632c", "#2c2a5c");
  private readonly globe: Globe;
  private readonly sun = new Halo(SUN_COLOR, 15, 1);
  private readonly figures: readonly Figure[];

  /**
   * Sets up the young planet.
   *
   * @param data - The planet, and whose shapes can be seen.
   * @param tools - Loads the pictures.
   */
  constructor(data: Extract<SceneData, { kind: "dawn" }>, tools: ActTools) {
    super(tools);
    this.globe = new Globe(data.globe, GLOBE.radius, tools);
    this.globe.position.set(0, GLOBE.y, GLOBE.z);
    this.figures = data.heroes.map((hero) => new Figure({ ...hero, glow: SUN_COLOR }, tools, { height: HERO.height, isSmall: true }));
    this.glow.set(SUN_COLOR);
    this.scene.add(this.sky.nebula, this.sky.stars, this.sun, this.globe, ...this.figures);
    this.ready = Promise.all([this.globe.ready, ...this.figures.map((figure) => figure.ready)]);
  }

  override update({ progress, time, view }: Moment): void {
    this.fitCamera(view.aspect);
    const dawn = rise(0.05, 0.8, progress);
    const side = view.isTall ? 0 : SIDE;
    this.sky.update(time, view.aspect, view.pointer.x * 0.03, progress * 0.2);
    this.globe.setState({ time, turn: progress * 0.4, fade: 1 - dawn, heart: swell(0.05, 0.6, 0.2, progress) * 0.6 });
    this.globe.setSun(0.2, mix(-0.3, 0.7, dawn), mix(-0.8, 0.1, dawn));
    this.sun.position.set(side * 0.9, mix(-3, 0.95, dawn), GLOBE.z - 1);
    this.sun.setStrength(0.25 + dawn * 0.75, time);

    // One shape becomes the next: it can be anybody.
    const turn = 1 / this.figures.length;
    for (const [index, figure] of this.figures.entries()) {
      const isLast = index === this.figures.length - 1;
      const arrived = rise(index * turn * 0.8 + 0.08, index * turn * 0.8 + 0.24, progress);
      const gone = isLast ? 0 : rise((index + 1) * turn * 0.8 + 0.08, (index + 1) * turn * 0.8 + 0.2, progress);
      figure.position.set(side, HERO.y + (view.isTall ? 0.35 : 0) - 0.75, HERO.z);
      figure.setLamp(0.5, 0.9);
      figure.setLook({ shade: 1, appear: arrived * (1 - gone), power: 0 });
    }
    this.camera.position.set(view.pointer.x * 0.2, track([[0, 0.5], [1, 0]], progress), track([[-0.3, 2], [1, 0]], progress));
    this.camera.lookAt(0, 0.05, GLOBE.z);
  }
}
