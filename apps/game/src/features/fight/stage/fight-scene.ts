import * as Phaser from "phaser";

import { getMove } from "../engine/moves";
import type { StepControls } from "../engine/messages";
import type { Fighter, FightEvent, Weight } from "../engine/types";
import { stepMatch, type Match } from "../engine/match";
import { STEPS_PER_SECOND, TIMING } from "../engine/constants";
import type { Side } from "@/types/hero";

import { createBackdrop, type Backdrop } from "./backdrop";
import { showBeam } from "./beam";
import { createFightCamera, WORLD, type FightCamera } from "./camera";
import type { EffectPicture } from "./effect-art";
import { between, scatter } from "./effects";
import type { Ground } from "./grounds";
import { createImpactCut, type ImpactCut } from "./impact-cut";
import { GUARD_STOP, IMPACTS, MOVE_IMPACTS } from "./impact-feel";
import { showCrash, showDust, showSpeed } from "./impacts";
import { createFrameActor, type Actor } from "../frames/frame-actor";
import { createFrameEffects, type FrameEffects } from "../frames/frame-effects";
import type { FrameArt } from "../frames/frame-loader";
import type { Point } from "./point";
import { createSprites, type Sprites } from "./sprites";
import { STAGE_COLORS } from "./themes";
import { createWeather, type Weather } from "./weather";

/** Everything the stage shows, loaded before the fight starts. */
export interface StageAssets {
  /** The drawings of both heroes. */
  heroes: Readonly<Record<Side, FrameArt>>;
  /** The effects that code draws: dust, stones, sparks. */
  effects: readonly EffectPicture[];
  /** The place of each round. The last one is for sudden death. */
  grounds: readonly Ground[];
}

/** What the stage needs from outside. */
export interface FightSceneOptions {
  /** The fight. */
  match: Match;
  /** The pictures. */
  assets: StageAssets;
  /**
   * Reads what is held in the next step. Null while an opponent elsewhere is
   * behind. May correct the past of the fight.
   */
  readControls: () => StepControls | null;
  /** Ends a step and decides which of its events to show. */
  settle: (events: readonly FightEvent[]) => readonly FightEvent[];
  /** Called after every step with what happened. */
  onStep: (events: readonly FightEvent[]) => void;
  /** Whether the player asked for less motion. */
  isCalm: boolean;
}

/** A hit, or one that was guarded. */
type Blow = Extract<FightEvent, { type: "hit" | "guard" }>;

const STEP_MS = 1000 / STEPS_PER_SECOND;
/** After a long pause the fight continues instead of rushing to catch up. */
const MAX_FRAME_MS = 100;
/** The last hit of a round is shown in slow motion. */
const SLOW = { until: 42, speed: 0.32 } as const;
/** Falling faster than this breaks the ground. */
const CRASH_SPEED = 25;
/** How hard blows push a body. */
const BLOW_FORCE: Readonly<Record<Weight, number>> = { light: 1, heavy: 1.7, power: 1.9, super: 2.2 };
/** What is left of a blow behind a guard. */
const GUARDED_FORCE = 0.5;
const SIDES = ["left", "right"] as const;
/** Share of a correction that is still visible after one more step. A jump becomes a quick glide. */
const SLIP_LEFT = 0.78;
/** A fighter who has to move farther than this was somewhere else entirely, such as in the last round. */
const LONGEST_SLIP = 420;

/** Draws the fight. All rules are in the engine; this only shows them. */
export class FightScene extends Phaser.Scene {
  private readonly options: FightSceneOptions;
  private actors!: Record<Side, Actor>;
  private sprites!: Sprites;
  /** The effects from the heroes' sheets. */
  private frameEffects!: FrameEffects;
  private glow!: Phaser.GameObjects.Graphics;
  private shadows!: Phaser.GameObjects.Graphics;
  private cut!: ImpactCut;
  private backdrop!: Backdrop;
  private weather!: Weather;
  private view!: FightCamera;
  /** Whose super move has stopped everything else. */
  private star: Side | null = null;
  /** How far each fighter is still shown from where a correction has put them. */
  private readonly slips: Record<Side, Point> = { left: { x: 0, y: 0 }, right: { x: 0, y: 0 } };
  private waiting = 0;
  private clock = 0;
  private isPaused = false;

  /**
   * Creates the scene.
   *
   * @param options - See {@link FightSceneOptions}.
   */
  constructor(options: FightSceneOptions) {
    super("fight");
    this.options = options;
  }

  /** Builds the stage. Phaser calls this once. */
  create(): void {
    const { assets, isCalm } = this.options;
    for (const { key, canvas } of assets.effects) this.textures.addCanvas(key, canvas);

    const middle = { x: WORLD.width / 2, y: WORLD.height / 2 };
    this.cameras.main.setBackgroundColor(STAGE_COLORS.ink);
    this.backdrop = createBackdrop(this, assets.grounds);
    this.weather = createWeather(this, isCalm);
    const cover = this.add
      .rectangle(middle.x, middle.y, WORLD.width * 2, WORLD.height * 2, STAGE_COLORS.ink)
      .setAlpha(0);
    this.cut = createImpactCut(cover, isCalm);
    this.shadows = this.add.graphics();
    const back = this.add.container();
    const getShadow = () => this.getGround().shadow;
    const { left, right } = this.options.match.fighters;
    const isTwin = left.heroId === right.heroId;
    const createHero = (side: Side) =>
      createFrameActor(this, assets.heroes[side], { side, isTwin }, getShadow, isCalm);
    this.actors = { right: createHero("right"), left: createHero("left") };
    // Both shadows lie under both fighters.
    for (const side of SIDES) this.children.bringToTop(this.actors[side].container);
    this.glow = this.add.graphics();
    this.sprites = createSprites(this, this.add.container(), assets.effects);
    const layers = { front: this.sprites.layer, back };
    this.frameEffects = createFrameEffects(this, layers, Object.values(assets.heroes));
    this.view = createFightCamera(this.cameras.main, isCalm);
    for (const side of SIDES) this.actors[side].remember(this.options.match.fighters[side]);
  }

  /**
   * Stops or continues the fight. The picture still follows the window's size.
   *
   * @param isPaused - Whether to stop.
   */
  setPaused(isPaused: boolean): void {
    this.isPaused = isPaused;
  }

  /**
   * Runs the rules at a fixed speed and draws the moment in between. Phaser
   * calls this for every picture, so 60 and 144 pictures a second both look
   * smooth and play the same.
   *
   * @param _time - Not used.
   * @param delta - Milliseconds since the last picture.
   */
  override update(_time: number, delta: number): void {
    const { match, settle, onStep } = this.options;
    if (this.isPaused) {
      this.view.update([match.fighters.left, match.fighters.right], this.getStar(), 0);
      this.backdrop.show(this.getGround());
      return;
    }
    const isSlow = match.phase === "knockout" && match.age < SLOW.until;
    const passed = Math.min(delta, MAX_FRAME_MS) * (isSlow ? SLOW.speed : 1);
    this.waiting += passed;
    while (this.waiting >= STEP_MS) {
      const controls = this.readControls();
      if (!controls) {
        // Hold the last moment, and do not rush afterwards.
        this.waiting = STEP_MS;
        break;
      }
      this.waiting -= STEP_MS;
      for (const side of SIDES) this.actors[side].remember(match.fighters[side]);
      const round = match.round;
      const events = settle(stepMatch(match, controls.left, controls.right));
      if (match.round !== round) {
        for (const side of SIDES) this.actors[side].remember(match.fighters[side]);
      }
      for (const event of events) this.showEvent(event);
      onStep(events);
    }
    const steps = passed / STEP_MS;
    this.clock += steps;
    this.draw(steps, this.waiting / STEP_MS);
  }

  /**
   * Reads what is held, and hides the jump when that corrects where somebody is.
   *
   * @returns The controls, or null to wait.
   */
  private readControls(): StepControls | null {
    const { match, readControls } = this.options;
    const before = SIDES.map((side) => ({ side, x: match.fighters[side].x, y: match.fighters[side].y }));
    const controls = readControls();
    for (const { side, x, y } of before) {
      const { x: newX, y: newY } = match.fighters[side];
      if (x === newX && y === newY) continue;
      const slip = { x: this.slips[side].x + x - newX, y: this.slips[side].y + y - newY };
      this.slips[side] = Math.hypot(slip.x, slip.y) > LONGEST_SLIP ? { x: 0, y: 0 } : slip;
    }
    return controls;
  }

  /**
   * Finds the fighter whose super move has stopped everything else.
   *
   * @returns The fighter, or null.
   */
  private getStar(): Fighter | null {
    return this.star && this.options.match.fighters[this.star];
  }

  /**
   * Draws one picture.
   *
   * @param steps - Steps since the last picture.
   * @param ahead - Share of the next step that has already passed.
   */
  private draw(steps: number, ahead: number): void {
    const { match } = this.options;
    const { left, right } = match.fighters;
    if (match.freeze === 0) this.star = null;
    this.cut.update(steps, this.star !== null);
    for (const side of SIDES) {
      const { x, y } = this.slips[side];
      const left = SLIP_LEFT ** steps;
      this.slips[side] = { x: x * left, y: y * left };
    }

    this.glow.clear();
    this.shadows.clear();
    const { sprites, glow: graphics, clock, frameEffects } = this;
    for (const side of SIDES) {
      const fighter = match.fighters[side];
      const actor = this.actors[side];
      // Only the star of a super move keeps moving while time stands still.
      const isStopped = match.freeze > 0 && side !== this.star;
      const alone = match.freeze > 0 && !isStopped ? TIMING.superFreeze - match.freeze + ahead : 0;
      const isOver = match.phase === "knockout" || match.phase === "over";
      const isBeaten = isOver && match.roundWinner !== null && match.roundWinner !== side;
      const intro = match.phase === "intro" ? match.age : null;
      const slip = this.slips[side];
      const moment = { clock, steps: isStopped ? 0 : steps, ahead, alone, isBeaten, intro, slip };
      const hand = actor.update(fighter, moment);
      frameEffects.show(fighter, hand);
      this.drawShadow({ ...fighter, x: fighter.x + slip.x, y: Math.max(0, fighter.y + slip.y) });
      if (!isStopped) showBeam({ sprites, graphics, steps, clock }, fighter, hand);
    }
    sprites.update(steps);
    frameEffects.showShots(match.shots);
    frameEffects.update(steps);
    this.view.update([left, right], this.getStar(), steps);
    this.backdrop.show(this.getGround());
    this.weather.update(this.getGround().air, steps);
  }

  /**
   * Finds the place of the current round.
   *
   * @returns The place.
   */
  private getGround(): Ground {
    const { match, assets } = this.options;
    const ground = assets.grounds[Math.min(match.round, assets.grounds.length) - 1];
    if (!ground) throw new Error("A fight needs at least one place.");
    return ground;
  }

  /**
   * Darkens the ground right under a fighter. It shrinks as they rise.
   *
   * @param fighter - The fighter.
   */
  private drawShadow({ x, y, mode }: Fighter): void {
    const size = 1 / (1 + y / 260);
    const width = (mode === "down" ? 260 : 170) * size;
    this.shadows.fillStyle(STAGE_COLORS.ink, 0.35 * size);
    this.shadows.fillEllipse(x, WORLD.ground, width, 26 * size);
  }

  /**
   * Leaves lines of speed behind a fighter.
   *
   * @param fighter - The fighter.
   * @param angle - The way they move, in radians.
   */
  private showSpeedLines({ x, y }: Fighter, angle: number): void {
    showSpeed(this.sprites, { x, y: WORLD.ground - y - 190 }, angle);
  }

  /**
   * Shows how a hit feels: both fighters hold still, the picture shakes, and
   * something bursts.
   *
   * @param hit - The hit.
   */
  private showHit({ by, heroId, weight }: Blow): void {
    const { fighters } = this.options.match;
    const attacker = fighters[by];
    const target = fighters[by === "left" ? "right" : "left"];
    // A strike freezes the attacker as well. A shot does not, wherever they are by then.
    const strike = attacker.freeze > 0 ? attacker.moveId : null;
    // Of several hits only the last one feels strong.
    const hasMore = strike !== null && attacker.landed < (getMove(heroId, strike).hits ?? 1);
    const kind = hasMore ? "light" : MOVE_IMPACTS[strike ?? "shot"];
    const { hitStop, shake } = IMPACTS[kind];
    if (strike) this.actors[by].hold(hitStop);
    this.actors[target.side].hold(hitStop);
    this.frameEffects.hit(attacker, target, kind);
    this.view.shakeBy(shake, weight !== "light");
  }

  /**
   * Shows a blow that was guarded.
   *
   * @param blow - The blow.
   */
  private showGuarded({ by, weight }: Blow): void {
    const attacker = this.options.match.fighters[by];
    const target = this.options.match.fighters[by === "left" ? "right" : "left"];
    const actor = this.actors[target.side];
    actor.brace(BLOW_FORCE[weight] * GUARDED_FORCE);
    actor.hold(GUARD_STOP);
    if (attacker.freeze > 0) this.actors[by].hold(GUARD_STOP);
    this.frameEffects.guard(target);
  }

  /**
   * Shows something that happened.
   *
   * @param event - What happened.
   */
  private showEvent(event: FightEvent): void {
    const { fighters } = this.options.match;
    const { sprites } = this;
    switch (event.type) {
      case "guard":
        this.showGuarded(event);
        break;
      case "hit": {
        const { weight, by } = event;
        const target = by === "left" ? "right" : "left";
        this.showHit(event);
        this.actors[target].hit(weight, BLOW_FORCE[weight]);
        const isLauncher = fighters[by].moveId === "uppercut";
        const isPower = weight === "power" || weight === "super";
        if (isPower || isLauncher) this.cut.strike();
        break;
      }
      case "swing":
      case "power":
      case "super": {
        const fighter = fighters[event.side];
        this.children.bringToTop(this.actors[event.side].container);
        this.children.bringToTop(this.glow);
        this.children.bringToTop(sprites.layer);
        if (event.type === "super") this.star = event.side;
        if (event.moveId === "rush" || event.moveId === "airSlam") {
          const angle = event.moveId === "rush" ? 0 : Math.PI / 3;
          this.showSpeedLines(fighter, fighter.facing === 1 ? angle : Math.PI - angle);
        }
        break;
      }
      case "leap":
        this.showSpeedLines(fighters[event.side], -Math.PI / 2);
        showDust(sprites, { x: fighters[event.side].x, y: WORLD.ground }, 0.5, 0);
        break;
      case "land":
        // The drawn effects raise the dust.
        this.actors[event.side].land(1);
        break;
      case "jump":
        showDust(sprites, { x: fighters[event.side].x, y: WORLD.ground }, 0.2, 0);
        break;
      case "dash": {
        const fighter = fighters[event.side];
        const isRight = fighter.vx > 0;
        this.showSpeedLines(fighter, isRight ? 0 : Math.PI);
        showDust(sprites, { x: fighter.x, y: WORLD.ground }, 0.3, isRight ? -1 : 1);
        break;
      }
      case "floor": {
        this.actors[event.side].land(event.speed / CRASH_SPEED);
        if (event.speed > CRASH_SPEED) {
          showCrash(sprites, { x: fighters[event.side].x, y: WORLD.ground });
          this.view.shake("super");
          this.cut.strike();
        } else {
          this.view.shake("heavy");
        }
        break;
      }
      case "shotEnd": {
        const { x, data, heroId } = event.shot;
        const point = { x, y: WORLD.ground - data.altitude };
        scatter(sprites, heroId, point, { count: 8, speed: 10, size: 0.7 });
        break;
      }
      case "ko": {
        const { x, y } = fighters[event.side];
        const point = { x, y: WORLD.ground - y - 200 };
        this.view.shake("super");
        this.cut.strike();
        for (const size of [1.8, 2.8, 4]) {
          sprites.add({
            key: "ring",
            ...point,
            life: between(20, 34),
            size: [0.2, size],
            alpha: [1, 0],
            glows: true,
          });
        }
        break;
      }
      case "shot":
      case "bell":
        break;
    }
  }
}
