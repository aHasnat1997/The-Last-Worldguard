import { Group } from "three";

import type { SceneData } from "@/lib/scene-data";

import { Act, type ActTools, type Moment } from "../act";
import { Emblem } from "../parts/emblem";
import { Globe } from "../parts/globe";
import { Halo } from "../parts/halo";
import { Sky } from "../parts/sky";
import { Spiral } from "../parts/spiral";
import { mix, rise, swell } from "../timeline";

const WARM = "#c2541c";
const COLD = "#3a2a6e";
const SUN = "#ff8a3c";
const DISTANCE = 15;
const WAY = 34;
/** The planet in the logo is above its middle, by this share of the logo's height. */
const HEART = 0.12;
/** Two planets share each way around the sun and are always opposite each other. Everything is in widths of the logo. */
const PLANETS_PER_ORBIT = 2;
const ORBITS = { first: 0.58, step: 0.135, depth: 0.26, speed: 0.11 };
const SIZES = [0.036, 0.044, 0.03, 0.05, 0.04, 0.034, 0.052, 0.038, 0.046, 0.05] as const;
/** How flat the ways look and how much they lean. On wide windows the planets pass above the letters of the logo. Phones are narrow, so there the planets go over and under the logo. */
const LOOK = { wide: { flatness: 0.155, lean: -0.1 }, tall: { flatness: 0.8, lean: -0.35 } };
const TURN = Math.PI * 2;

/** The first picture: a small galaxy with the logo as its sun. Scrolling flies right into the sun. */
export class OpeningAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly sky = new Sky(WARM, COLD);
  private readonly spiral = new Spiral("#ff9a52", "#6a5cff");
  private readonly corona = new Halo(SUN, 2.3);
  private readonly core = new Halo("#ffc27a", 1.05);
  private readonly emblem = new Emblem();
  private readonly system = new Group();
  private readonly globes: readonly Globe[];

  /**
   * Sets up the galaxy.
   *
   * @param data - The logo and the planets.
   * @param tools - Loads the pictures.
   */
  constructor({ logo, globes }: Extract<SceneData, { kind: "opening" }>, tools: ActTools) {
    super(tools);
    // Small devices get half of the planets, so that the first screen is there quickly.
    const chosen = tools.isSmall ? globes.filter((_, index) => index % PLANETS_PER_ORBIT === 0) : globes;
    this.globes = chosen.map((art, index) => new Globe(art, SIZES[index % SIZES.length] ?? 0.04, tools));
    this.glow.set(WARM);
    this.system.add(this.spiral, this.corona, this.core, ...this.globes);
    this.scene.add(this.sky.nebula, this.sky.stars, this.system, this.emblem);
    const picture = tools.textures.load(tools.isSmall ? logo.small : logo.picture).then((texture) => this.emblem.setPicture(texture));
    this.ready = Promise.all([picture, ...this.globes.map((globe) => globe.ready)]);
  }

  override update({ progress, time, seconds, view }: Moment): void {
    this.fitCamera(view.aspect);
    const way = rise(0, 1, progress);
    this.sky.update(time, view.aspect, view.pointer.x * 0.03, progress * 0.3);
    this.camera.position.set(view.pointer.x * 0.35, view.pointer.y * -0.25, mix(0, -WAY, way));

    const shown = this.emblem.follow(this.camera, DISTANCE, seconds);
    const { flatness, lean } = view.isTall ? LOOK.tall : LOOK.wide;
    // The whole galaxy grows with the logo, so the planets rush past while the reader flies into the sun.
    this.system.visible = shown > 0;
    this.system.position.copy(this.emblem.position);
    this.system.position.y += this.emblem.scale.y * HEART;
    this.system.scale.setScalar(this.emblem.scale.x);
    this.system.rotation.z = lean + view.pointer.x * 0.03;
    this.placePlanets(time, flatness + view.pointer.y * 0.03);

    const pulse = 1 + 0.07 * Math.sin(time * 0.9) + 0.04 * Math.sin(time * 2.3);
    const flare = swell(0.14, 0.4, 0.12, progress);
    this.spiral.position.z = -ORBITS.depth;
    this.spiral.setState({ time, strength: shown, flatness: Math.min(flatness * 2, 1) });
    this.corona.position.z = -0.02;
    this.corona.setStrength((0.6 * pulse + flare * 0.5) * shown);
    this.core.position.z = -0.01;
    this.core.setStrength((0.5 * pulse + flare * 0.5) * shown);
  }

  override dispose(): void {
    this.emblem.leave();
    super.dispose();
  }

  private placePlanets(time: number, flatness: number): void {
    for (const [index, globe] of this.globes.entries()) {
      const orbit = Math.floor(index / PLANETS_PER_ORBIT);
      const far = ORBITS.first + orbit * ORBITS.step;
      // As in the real sky, the outer ones are slower.
      const speed = ORBITS.speed * (ORBITS.first / far) ** 1.5;
      const turn = time * speed + orbit * 2.4 + ((index % PLANETS_PER_ORBIT) / PLANETS_PER_ORBIT) * TURN;
      const near = Math.sin(turn);
      globe.position.set(Math.cos(turn) * far, -near * far * flatness, near * far * ORBITS.depth);
      // Lit by the logo. Those in front keep a little light, or they would be black.
      globe.setSun(-Math.cos(turn), near * flatness + 0.25, 0.45 - near * 0.5);
      globe.setState({ time: time * 3 + index * 9 });
    }
  }
}
