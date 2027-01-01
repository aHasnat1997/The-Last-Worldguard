import { Vector3 } from "three";

import type { FigurePoint, SceneData } from "@/lib/scene-data";

import { Act, type ActTools, type Moment, type View } from "../act";
import { Air } from "../parts/air";
import { Figure } from "../parts/figure";
import { Halo } from "../parts/halo";
import { Lettering } from "../parts/lettering";
import { FLOOR, Place } from "../parts/place";
import { mix, rise, swell, track } from "../timeline";

const HEIGHT = 3.35;
const STAND = { x: 1.3, z: -6.1 };
/** Phones show the hero in the middle and further away, so that the text fits below. */
const TALL_STAND = { x: 0, z: -7.9 };
const NAME = { z: -9.2, y: 0.95, width: 9.6, height: 2.9 };
/** How near a close-up goes. Nearer than this the painting gets blurry. */
const CLOSE_UP = 3.5;
/** Close-ups do not go lower than this on the figure, so that the face stays in the picture. */
const LOWEST_DETAIL = 0.46;
/** The close-ups share this part of the scene. */
const DETAILS = { from: 0.3, length: 0.62 };
/** The hero steps into the light by themselves, this many seconds after the pictures have arrived. */
const ENTRANCE = { from: 0.5, to: 1.7 };

/** The large painting of a hero on their own page. They stand still, and the camera goes straight to the details. */
export class PortraitAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly place: Place;
  private readonly air: Air;
  private readonly figure: Figure;
  private readonly name: Lettering;
  private readonly halo: Halo;
  private readonly closeUps: readonly FigurePoint[];
  private readonly hasStorm: boolean;
  private hasArrived = false;
  private age = 0;

  /**
   * Puts the hero on their ground.
   *
   * @param data - The hero, the place, and what to look at.
   * @param tools - Loads the pictures.
   */
  constructor({ hero, place, closeUps }: Extract<SceneData, { kind: "portrait" }>, tools: ActTools) {
    super(tools);
    this.closeUps = closeUps;
    this.hasStorm = place.air === "storm";
    this.place = new Place(place, tools);
    this.air = new Air(place.air, tools.isSmall);
    this.figure = new Figure(hero, tools, { height: HEIGHT });
    this.figure.renderOrder = 1;
    this.figure.setLamp(-0.6, 0.8);
    this.halo = new Halo(hero.glow, 7.5, 0.8, true);
    this.name = new Lettering(hero.name, hero.glow, NAME.width, NAME.height);
    this.glow.set(hero.glow);
    this.scene.add(this.place, this.name, this.halo, this.figure, this.air);
    this.ready = Promise.all([this.place.ready, this.figure.ready, this.name.ready]).then(() => (this.hasArrived = true));
  }

  override update({ progress, time, seconds, view }: Moment): void {
    this.fitCamera(view.aspect);
    if (this.hasArrived) this.age += seconds;
    const burst = swell(ENTRANCE.from, ENTRANCE.to * 2, 0.7, this.age);
    const flash = this.hasStorm ? Math.max(Math.sin(time * 0.9) * Math.sin(time * 2.3) - 0.72, 0) * 1.3 : 0;
    this.place.setLight(track([[-0.3, 0.35], [0.15, 0.62], [0.9, 0.7]], progress) + flash + burst * 0.1);
    this.air.update(time);

    const { x, z } = view.isTall ? TALL_STAND : STAND;
    this.figure.position.set(x, FLOOR, z);
    this.figure.setLook({ shade: 1 - rise(ENTRANCE.from, ENTRANCE.to, this.age), power: burst });
    this.halo.position.set(x, FLOOR + HEIGHT * 0.58, z - 0.7);
    this.halo.setStrength(0.3 + burst * 0.45, time);

    this.name.position.set(mix(0.9, -0.9, progress), NAME.y, NAME.z);
    this.name.material.opacity = track([[0.3, 0.7], [0.45, 0.13]], progress);
    // On a phone only a few letters would be seen, and the text has the name as well.
    this.name.visible = !view.isTall;
    this.moveCamera(progress, view);
  }

  private moveCamera(progress: number, view: View): void {
    this.camera.position.set(view.pointer.x * 0.08, -view.pointer.y * 0.04 - (view.isTall ? 0.6 : 0), track([[0, 0], [0.3, -0.3]], progress));
    const share = DETAILS.length / Math.max(this.closeUps.length, 1);
    for (const [index, point] of this.closeUps.entries()) {
      const from = DETAILS.from + index * share;
      const near = swell(from, from + share, share * 0.36, progress);
      if (near === 0) continue;
      const spot = this.figure.locate({ x: point.x, y: Math.min(point.y, LOWEST_DETAIL) });
      // Leaves room for the text beside the detail, or below it on phones.
      const goal = new Vector3(spot.x - (view.isTall ? 0 : 1.05), spot.y - (view.isTall ? 0.45 : 0.3), spot.z + CLOSE_UP);
      this.camera.position.lerp(goal, near);
    }
  }
}
