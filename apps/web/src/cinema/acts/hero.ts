import type { HeroStaging, SceneData, WinPose } from "@/lib/scene-data";

import { Act, type ActTools, type Moment, type View } from "../act";
import { Air } from "../parts/air";
import { Drawing } from "../parts/drawing";
import { Halo } from "../parts/halo";
import { Lettering } from "../parts/lettering";
import { FLOOR, Place } from "../parts/place";
import { Shadow } from "../parts/shadow";
import { clamp01, follow, mix, rise, swell } from "../timeline";

/** A standing hero is about this many pixels high on the sheets. */
const DRAWN_HEIGHT = 520;
/** Phones show everybody in the middle and from further away. The camera moves up or down to leave room for the text. */
const TALL = { z: -8, size: 2.95, above: 0.68, below: -0.75 };
const NAME = { width: 9.6, height: 2.9 };
const NAME_LIGHT = 0.7;
/** When the power breaks out, as shares of the winning action. They fit the fourth and the sixth drawing. */
const BURSTS = [{ from: 0.35, to: 0.53 }, { from: 0.6, to: 0.78 }] as const;
/** How quickly one drawing becomes the next. Slower, and the hero would be seen twice. */
const CHANGE_SPEED = 20;

/** A hero on their own ground. The reader's scrolling plays their winning action, forwards and backwards. */
export class HeroAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly staging: HeroStaging;
  private readonly poses: readonly WinPose[];
  private readonly place: Place;
  private readonly air: Air;
  private readonly drawing: Drawing<WinPose>;
  /** The drawing before this one. It fades while the new one comes. */
  private readonly trace: Drawing<WinPose>;
  private readonly shadow = new Shadow();
  private readonly name: Lettering;
  private readonly halo: Halo;
  private readonly hasStorm: boolean;
  /** The drawings of the burst shine already. In front of a bright sky, more light would only be white. */
  private readonly burstLight: number;
  private pose: WinPose = "win_0";
  private lastPose: WinPose = "win_0";
  private change = 1;

  /**
   * Puts the hero on their ground.
   *
   * @param data - The hero, the place, and where everything stands.
   * @param tools - Loads the pictures.
   */
  constructor({ hero, place, staging }: Extract<SceneData, { kind: "hero" }>, tools: ActTools) {
    super(tools);
    this.staging = staging;
    this.poses = Object.keys(hero.sheet.frames).sort() as WinPose[];
    this.burstLight = place.air === "feathers" ? 0.12 : 0.55;
    this.hasStorm = place.air === "storm";
    this.place = new Place(place, tools);
    this.air = new Air(place.air, tools.isSmall);
    const unit = 1 / DRAWN_HEIGHT;
    this.drawing = new Drawing(hero.sheet, unit);
    this.trace = new Drawing(hero.sheet, unit);
    this.halo = new Halo(hero.glow, 7.5, 0.8, true);
    this.name = new Lettering(hero.name, hero.glow, NAME.width * staging.name.size, NAME.height * staging.name.size);
    this.name.rotation.z = staging.name.turn;
    this.glow.set(hero.glow);
    [this.halo, this.shadow, this.trace, this.drawing].forEach((layer, index) => (layer.renderOrder = index));
    this.scene.add(this.place, this.name, this.halo, this.shadow, this.trace, this.drawing, this.air);
    const picture = tools.textures.load(tools.isSmall ? hero.small : hero.picture).then((sheet) => {
      this.drawing.setSheet(sheet);
      this.trace.setSheet(sheet);
    });
    this.ready = Promise.all([this.place.ready, this.name.ready, picture]);
  }

  override update({ progress, time, seconds, view }: Moment): void {
    this.fitCamera(view.aspect);
    const { acting, name, camera } = this.staging;
    const way = rise(-0.1, 1.1, progress);
    const action = clamp01((progress - acting.from) / (acting.to - acting.from));
    const burst = Math.max(...BURSTS.map(({ from, to }) => swell(from, to, 0.05, action)));
    const flash = this.hasStorm ? Math.max(Math.sin(time * 0.9) * Math.sin(time * 2.3) - 0.72, 0) * 1.3 : 0;
    this.place.setLight(mix(0.5, 0.7, way) + flash + burst * this.burstLight * 0.25);
    this.air.update(time);
    this.playAction(action, seconds);
    this.placeHero(way, burst, { time, view, shade: 1 - rise(-0.25, 0.06, progress) });

    this.name.position.set(mix(name.from.x, name.to.x, way), mix(name.from.y, name.to.y, way), name.z);
    this.name.material.opacity = NAME_LIGHT * rise(-0.1, 0.08, progress) * (1 - 0.8 * rise(name.until, name.until + 0.15, progress));
    // On a phone only a few letters would be seen, and the text has the name as well.
    this.name.visible = !view.isTall;

    // Straight on, without turning: the ground goes past the hero, and nothing circles around them.
    const near = burst * 0.22;
    if (view.isTall) this.camera.position.set(0, this.staging.isTextAbove ? TALL.above : TALL.below, -near);
    else {
      const ride = rise(-0.1, camera.until, progress);
      this.camera.position.set(
        mix(camera.from.x, camera.to.x, ride) + view.pointer.x * 0.08,
        mix(camera.from.y, camera.to.y, ride) - view.pointer.y * 0.04,
        mix(camera.from.z, camera.to.z, ride) - near,
      );
    }
  }

  private playAction(action: number, seconds: number): void {
    const pose = this.poses[Math.min(Math.floor(action * this.poses.length), this.poses.length - 1)] ?? this.pose;
    if (pose !== this.pose) {
      this.lastPose = this.pose;
      this.pose = pose;
      this.change = 0;
    }
    this.change = this.change > 0.98 ? 1 : follow(this.change, 1, CHANGE_SPEED, seconds);
    // The old drawing only goes when the new one is there, so nobody can see through the hero.
    this.drawing.show(this.pose, 0, rise(0, 0.6, this.change));
    this.trace.show(this.lastPose, 0, 1 - rise(0.4, 1, this.change));
    this.trace.visible = this.change < 1;
  }

  private placeHero(way: number, burst: number, { time, view, shade }: { time: number; view: View; shade: number }): void {
    const { hero } = this.staging;
    const size = view.isTall ? TALL.size : hero.size;
    const x = view.isTall ? 0 : mix(hero.from.x, hero.to.x, way);
    const z = view.isTall ? TALL.z : mix(hero.from.z, hero.to.z, way);
    const facing = hero.isMirrored ? -1 : 1;
    for (const drawing of [this.drawing, this.trace]) {
      drawing.position.set(x, FLOOR, z);
      drawing.scale.set(facing * size, size, 1);
      drawing.setShade(shade * 0.9);
    }
    this.shadow.position.set(x, FLOOR, z);
    this.shadow.scale.setScalar(size);
    this.halo.position.set(x + facing * size * 0.12, FLOOR + size * 0.72, z - 0.5);
    this.halo.setStrength(0.22 + burst * this.burstLight, time);
  }
}
