import type { SceneData } from "@/lib/scene-data";

import { Act, type ActTools, type Moment } from "../act";
import { Figure } from "../parts/figure";
import { Globe } from "../parts/globe";
import { Halo } from "../parts/halo";
import { Sky } from "../parts/sky";
import { mix, rise, swell, track } from "../timeline";

const GLOBE_Z = -6;
const HERO = { height: 2.9, y: -1.45, z: -3.6 };
const SIDE = 1.5;
const TALL_LIFT = 0.55;
/** Phones are narrow, so the camera stays further away. */
const TALL_DISTANCE = 2.3;

/** A planet from near. When it has a hero, light breaks out of it and the hero is born. */
export class BirthAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly sky: Sky;
  private readonly globe: Globe;
  private readonly halo: Halo;
  private readonly figure: Figure | null;

  /**
   * Sets up the planet.
   *
   * @param data - The planet and who is born.
   * @param tools - Loads the pictures.
   */
  constructor(data: Extract<SceneData, { kind: "birth" }>, tools: ActTools) {
    super(tools);
    const { glow } = data.globe;
    this.sky = new Sky(glow, "#1d2140");
    this.globe = new Globe(data.globe, 1.75, tools);
    this.halo = new Halo(glow, 13, 1);
    this.figure = data.hero ? new Figure(data.hero, tools, { height: HERO.height }) : null;
    this.glow.set(glow);
    this.scene.add(this.sky.nebula, this.sky.stars, this.halo, this.globe);
    if (this.figure) this.scene.add(this.figure);
    this.ready = Promise.all([this.globe.ready, this.figure?.ready]);
  }

  override update({ progress, time, view }: Moment): void {
    this.fitCamera(view.aspect);
    const side = view.isTall ? 0 : SIDE;
    const lift = view.isTall ? TALL_LIFT : 0;
    const burst = this.figure ? swell(0.3, 0.72, 0.14, progress) : 0;
    this.sky.update(time, view.aspect, progress * 0.2 + view.pointer.x * 0.03, 0);
    this.globe.position.set(side, lift, GLOBE_Z);
    this.globe.setState({ time, turn: progress * 2.2, heart: this.figure ? track([[0.1, 0], [0.45, 0.8], [0.8, 0.12]], progress) : 0 });
    this.globe.setSun(mix(-0.9, 0.2, progress), 0.5, 0.55);
    this.halo.position.set(side, lift, GLOBE_Z + 0.4);
    this.halo.setStrength(0.3 + burst * 1.25, time);
    this.camera.position.set(
      view.pointer.x * 0.25 + Math.sin(progress * 1.6) * 0.5,
      -view.pointer.y * 0.15,
      track([[-0.5, 4.5], [0.4, 0], [1, 0.6]], progress) + (view.isTall ? TALL_DISTANCE : 0),
    );
    this.camera.lookAt(side * 0.45, lift * 0.3, GLOBE_Z);
    if (this.figure) this.placeFigure(this.figure, { progress, side, lift });
  }

  private placeFigure(
    figure: Figure,
    { progress, side, lift }: { progress: number; side: number; lift: number },
  ): void {
    const float = (1 - rise(0.45, 0.95, progress)) * 0.5;
    figure.position.set(side * 0.86, HERO.y + lift + float, HERO.z);
    figure.setLamp(-0.6, 0.8);
    figure.setLook({
      appear: rise(0.38, 0.62, progress),
      shade: 1 - rise(0.55, 0.78, progress),
      power: swell(0.45, 0.85, 0.15, progress),
    });
  }
}
