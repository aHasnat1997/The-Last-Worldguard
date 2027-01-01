import himaniSheet from "@/assets/fight/himani.json";
import kankalSheet from "@/assets/fight/kankal.json";
import type { DrawingSheet, SceneData } from "@/lib/scene-data";

import { Act, type ActTools, type Moment } from "../act";
import { Air } from "../parts/air";
import { Drawing } from "../parts/drawing";
import { Halo } from "../parts/halo";
import { FLOOR, Place } from "../parts/place";
import { follow, rise, swell, track, type Stop } from "../timeline";
import { getPose, HITS, LEFT_SCRIPT, RIGHT_SCRIPT, SHOT, ULTIMATE, type FighterScript, type Hit } from "./fight-script";

const SHEETS = { himani: himaniSheet, kankal: kankalSheet } as const;
type SheetName = keyof (typeof himaniSheet)["frames"];

const DEPTH = -7;
/** A standing hero is about 520 pixels high on the sheets. */
const UNIT = 2.25 / 520;
/** How long the light of a hit can be seen, as a share of the scene. */
const HIT_LENGTH = 0.035;
const ZOOM: readonly Stop[] = [
  [-0.3, 0], [0.14, -0.3], [0.255, -1.7], [0.31, -1], [0.37, -2], [0.46, -0.5], [0.6, -0.4], [0.66, -1.9], [0.75, -0.9], [0.86, -2], [0.95, -1.1],
];

/** A whole fight between two heroes, played by scrolling. */
export class FightAct extends Act {
  override readonly ready: Promise<unknown>;
  private readonly place: Place;
  private readonly air: Air;
  private readonly left: Drawing<SheetName>;
  private readonly right: Drawing<SheetName>;
  private readonly shot: Drawing<SheetName>;
  private readonly ultimate: Drawing<SheetName>;
  private readonly impacts: Readonly<Record<Hit["by"], Drawing<SheetName>>>;
  private readonly halos: Readonly<Record<Hit["by"], Halo>>;
  private shaking = 0;
  /** Who was just hit. They are white for a moment, also when the reader stops right there. */
  private struck: Hit["by"] | null = null;
  private lastProgress = 0;

  /**
   * Sets up the ground and both fighters.
   *
   * @param data - The fighters and the place.
   * @param tools - Loads the pictures.
   */
  constructor(data: Extract<SceneData, { kind: "fight" }>, tools: ActTools) {
    super(tools);
    const makeDrawing = (id: keyof typeof SHEETS) => new Drawing<SheetName>(SHEETS[id] satisfies DrawingSheet<SheetName>, UNIT);
    this.place = new Place(data.place, tools);
    this.air = new Air(data.place.air, tools.isSmall);
    [this.left, this.shot, this.ultimate] = [makeDrawing(data.left.id), makeDrawing(data.left.id), makeDrawing(data.left.id)];
    this.right = makeDrawing(data.right.id);
    this.impacts = { left: makeDrawing(data.left.id), right: makeDrawing(data.right.id) };
    this.halos = { left: new Halo(data.left.glow, 6, 1, true), right: new Halo(data.right.glow, 6, 1, true) };
    this.right.scale.x = -1;
    this.glow.set(data.right.glow);
    const layers = [this.place, this.ultimate, this.right, this.left, this.shot, this.impacts.left, this.impacts.right, this.halos.left, this.halos.right];
    layers.forEach((layer, index) => (layer.renderOrder = index));
    this.scene.add(...layers, this.air);
    this.ready = Promise.all([
      this.place.ready,
      tools.textures.load(data.left.sheet).then((sheet) => {
        for (const drawing of [this.left, this.shot, this.ultimate, this.impacts.left]) drawing.setSheet(sheet);
      }),
      tools.textures.load(data.right.sheet).then((sheet) => {
        for (const drawing of [this.right, this.impacts.right]) drawing.setSheet(sheet);
      }),
    ]);
  }

  override update({ progress, time, seconds, view }: Moment): void {
    this.fitCamera(view.aspect);
    // On a phone both must fit into a narrow picture.
    const spread = view.isTall ? 0.62 : 1;
    this.place.setLight(track([[-0.3, 0.45], [0.1, 0.8]], progress) - 0.35 * swell(0.78, 0.9, 0.04, progress));
    this.air.update(time);
    this.moveFighter(this.left, LEFT_SCRIPT, progress, spread);
    this.moveFighter(this.right, RIGHT_SCRIPT, progress, spread);
    this.drawEffects(progress, time, spread);

    const crossed = HITS.find(({ at }) => at > this.lastProgress && at <= progress);
    this.lastProgress = progress;
    this.shaking = crossed ? crossed.force : follow(this.shaking, 0, 6, seconds);
    if (crossed) this.struck = crossed.by === "left" ? "right" : "left";
    const shakeX = Math.sin(time * 71) * this.shaking * 0.07;
    const shakeY = Math.cos(time * 57) * this.shaking * 0.06;
    const middle = ((track(LEFT_SCRIPT.x, progress) + track(RIGHT_SCRIPT.x, progress)) / 2) * spread;
    this.camera.position.set(
      middle * 0.6 + shakeX + view.pointer.x * 0.1,
      shakeY - 0.1,
      track(ZOOM, progress) * (view.isTall ? 0.35 : 1),
    );
    this.camera.lookAt(middle * 0.8, FLOOR + 1.55, DEPTH);
  }

  private moveFighter(fighter: Drawing<SheetName>, script: FighterScript, progress: number, spread: number): void {
    fighter.position.set(track(script.x, progress) * spread, FLOOR + track(script.y, progress), DEPTH);
    const isStruck = this.struck === (fighter === this.left ? "left" : "right");
    fighter.show(getPose(script, progress), isStruck ? Math.min(this.shaking * 1.5, 0.8) * rise(0.25, 0.5, this.shaking) : 0);
  }

  private drawEffects(progress: number, time: number, spread: number): void {
    for (const by of ["left", "right"] as const) {
      const hit = HITS.find((entry) => entry.by === by && progress >= entry.at && progress < entry.at + HIT_LENGTH);
      const [impact, halo] = [this.impacts[by], this.halos[by]];
      impact.visible = hit !== undefined;
      halo.setStrength(0);
      if (!hit) continue;
      const left = 1 - (progress - hit.at) / HIT_LENGTH;
      impact.position.set(hit.x * spread, FLOOR + hit.y, DEPTH);
      impact.scale.setScalar((1.25 - left * 0.4) * (0.7 + hit.force * 0.5));
      impact.show("impact", 0, left);
      halo.position.copy(impact.position);
      halo.setStrength(left * hit.force * 0.55, time);
    }
    const way = (progress - SHOT.from) / (SHOT.to - SHOT.from);
    this.shot.visible = way > 0 && way < 1;
    this.shot.position.set((SHOT.start + (SHOT.end - SHOT.start) * way) * spread, FLOOR + SHOT.y, DEPTH);
    this.shot.show("projectile");
    const wave = swell(ULTIMATE.from, ULTIMATE.to, 0.02, progress);
    this.ultimate.visible = wave > 0;
    this.ultimate.position.set(ULTIMATE.x * spread, FLOOR - 0.1, DEPTH);
    this.ultimate.scale.setScalar(1.3 + rise(ULTIMATE.from, ULTIMATE.to, progress) * 0.5);
    this.ultimate.show("ultimate", 0, wave);
  }
}
