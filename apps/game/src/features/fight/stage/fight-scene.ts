import { findCharacter, IMPACTS } from "@The-Last-Worldguard/characters";
import * as Phaser from "phaser";

import { getMove } from "../engine/moves";
import type { Controls, Fighter, FightEvent, Weight } from "../engine/types";
import { stepMatch, type Match } from "../engine/match";
import { STEPS_PER_SECOND, TIMING } from "../engine/constants";
import type { Side } from "@/types/hero";

import { createActor, type Actor } from "./actor";
import { createBackdrop, type Backdrop } from "./backdrop";
import { createFightCamera, WORLD, type FightCamera } from "./camera";
import { MOVE_IMPACTS } from "./clip-table";
import { createDrawnEffects, type DrawnEffects } from "./drawn-effects";
import type { EffectPicture } from "./effect-art";
import { createAffliction, type Affliction } from "./affliction";
import { between, scatter } from "./effects";
import type { Ground } from "./grounds";
import { createImpactCut, type ImpactCut } from "./impact-cut";
import { showCrash, showDust, showGuard, showImpact, showSpeed } from "./impacts";
import { isWave, showPower, showPowerStart, showShot } from "./power-effects";
import type { PowerScene } from "./power-scene";
import type { RigArt } from "./rig-loader";
import type { EffectSheet } from "./sheet-effects";
import { createSprites, type Sprites } from "./sprites";
import { STAGE_COLORS } from "./themes";

/** Everything the stage shows, loaded before the fight starts. */
export interface StageAssets {
  /** The drawings of both heroes. */
  rigs: Readonly<Record<Side, RigArt>>;
  /** The effect pictures. */
  effects: readonly EffectPicture[];
  /** The sheets of the drawn effects. */
  sheets: readonly EffectSheet[];
  /** The place of each round. The last one is for sudden death. */
  grounds: readonly Ground[];
}

/** What the stage needs from outside. */
export interface FightSceneOptions {
  /** The fight. */
  match: Match;
  /** The pictures. */
  assets: StageAssets;
  /** Reads what the player holds. */
  readControls: () => Controls;
  /** Called after every step with what happened. */
  onStep: (events: readonly FightEvent[]) => void;
  /** Whether the player asked for less motion. */
  isCalm: boolean;
}

const STEP_MS = 1000 / STEPS_PER_SECOND;
/** After a long pause the fight continues instead of rushing to catch up. */
const MAX_FRAME_MS = 100;
/** The last hit of a round is shown in slow motion. */
const SLOW = { until: 42, speed: 0.32 } as const;
/** How long fire, ice and lightning stay on a victim. */
const LINGER_STEPS = 55;
/** Falling faster than this breaks the ground. */
const CRASH_SPEED = 25;
/** How hard blows push a body. */
const BLOW_FORCE: Readonly<Record<Weight, number>> = { light: 1, heavy: 1.7, power: 1.9, super: 2.2 };
/** What is left of a blow behind a guard. */
const GUARDED_FORCE = 0.5;
/** Height of a standing hero in the arena. */
const HERO_HEIGHT = 330;
const SIDES = ["left", "right"] as const;

/** Draws the fight. All rules are in the engine; this only shows them. */
export class FightScene extends Phaser.Scene {
  private readonly options: FightSceneOptions;
  private actors!: Record<Side, Actor>;
  private sprites!: Sprites;
  /** Like the sprites, but behind the fighters. */
  private backSprites!: Sprites;
  private drawnEffects!: DrawnEffects;
  private glow!: Phaser.GameObjects.Graphics;
  private shadows!: Phaser.GameObjects.Graphics;
  private cut!: ImpactCut;
  private readonly afflictions: Readonly<Record<Side, Affliction>> = {
    left: createAffliction(),
    right: createAffliction(),
  };
  private backdrop!: Backdrop;
  private view!: FightCamera;
  private star: Fighter | null = null;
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
    this.backdrop = createBackdrop(this, assets.grounds, isCalm);
    const cover = this.add
      .rectangle(middle.x, middle.y, WORLD.width * 2, WORLD.height * 2, STAGE_COLORS.ink)
      .setAlpha(0);
    this.cut = createImpactCut(cover, isCalm);
    this.shadows = this.add.graphics();
    const back = this.add.container();
    const getShadow = () => this.getGround().shadow;
    this.actors = {
      right: createActor(this, assets.rigs.right, "right", getShadow),
      left: createActor(this, assets.rigs.left, "left", getShadow),
    };
    // Both shadows lie under both fighters.
    for (const side of SIDES) this.children.bringToTop(this.actors[side].container);
    this.glow = this.add.graphics();
    this.sprites = createSprites(this, this.add.container(), assets.effects);
    this.backSprites = createSprites(this, back, assets.effects);
    this.drawnEffects = createDrawnEffects(this, { front: this.sprites.layer, back }, assets.sheets);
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
    const { match, readControls, onStep } = this.options;
    if (this.isPaused) {
      this.view.update([match.fighters.left, match.fighters.right], this.star, 0);
      this.backdrop.update(this.getGround());
      return;
    }
    const isSlow = match.phase === "knockout" && match.age < SLOW.until;
    const passed = Math.min(delta, MAX_FRAME_MS) * (isSlow ? SLOW.speed : 1);
    this.waiting += passed;
    while (this.waiting >= STEP_MS) {
      this.waiting -= STEP_MS;
      for (const side of SIDES) this.actors[side].remember(match.fighters[side]);
      const round = match.round;
      const events = stepMatch(match, readControls());
      if (match.round !== round) {
        for (const side of SIDES) {
          this.actors[side].remember(match.fighters[side]);
          this.afflictions[side].stop();
        }
      }
      for (const event of events) this.showEvent(event);
      onStep(events);
    }
    const steps = passed / STEP_MS;
    this.clock += steps;
    this.draw(steps, this.waiting / STEP_MS);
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

    this.glow.clear();
    this.shadows.clear();
    const scene = this.getPowerScene(steps);
    for (const side of SIDES) {
      const fighter = match.fighters[side];
      const actor = this.actors[side];
      // Only the star of a super move keeps moving while time stands still.
      const isStopped = match.freeze > 0 && fighter !== this.star;
      const alone = match.freeze > 0 && !isStopped ? TIMING.superFreeze - match.freeze + ahead : 0;
      const isOver = match.phase === "knockout" || match.phase === "over";
      const isBeaten = isOver && match.roundWinner !== null && match.roundWinner !== side;
      const moment = { clock: this.clock, steps: isStopped ? 0 : steps, ahead, alone, isBeaten };
      const figure = actor.update(fighter, moment);
      this.drawnEffects.show(fighter, figure);
      this.drawShadow(fighter);
      actor.drawSmear(this.glow, fighter);
      if (isStopped) continue;
      if (findCharacter(fighter.heroId)) {
        // Flames stay behind an animated body, so they never hide the attack. A shot has a drawn aura.
        const sprites = this.backSprites;
        if (fighter.moveId !== "shot") showPower({ ...scene, sprites }, fighter, figure);
      } else {
        showPower(scene, fighter, figure);
      }
      this.afflictions[side].update(scene, figure);
    }
    if (match.freeze === 0) {
      for (const shot of match.shots) {
        if (!findCharacter(shot.heroId) || isWave(shot)) showShot(scene, shot);
      }
    }
    this.sprites.update(steps);
    this.backSprites.update(steps);
    this.drawnEffects.showShots(match.shots);
    this.drawnEffects.update(steps);
    this.view.update([left, right], this.star, steps);
    this.backdrop.update(this.getGround());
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
   * Collects what the effects of powers need.
   *
   * @param steps - Steps since the last picture.
   * @returns The scene for the effects.
   */
  private getPowerScene(steps: number): PowerScene {
    const { sprites, glow: graphics, clock } = this;
    return { sprites, graphics, ground: WORLD.ground, steps, clock };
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
  private showHit({ by, heroId, weight, x, y }: Extract<FightEvent, { type: "hit" | "guard" }>): void {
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
    if (findCharacter(heroId)) {
      this.drawnEffects.hit(attacker, target, kind);
      this.view.shakeBy(shake, weight !== "light");
      return;
    }
    const direction = target.x >= attacker.x ? 1 : -1;
    showImpact(this.sprites, { heroId, point: { x, y: WORLD.ground - y }, weight, direction });
    this.view.shake(weight);
  }

  /**
   * Shows a blow that was guarded.
   *
   * @param blow - The blow.
   */
  private showGuarded({ by, weight, x, y }: Extract<FightEvent, { type: "hit" | "guard" }>): void {
    const attacker = this.options.match.fighters[by];
    const target = this.options.match.fighters[by === "left" ? "right" : "left"];
    const actor = this.actors[target.side];
    actor.brace({ weight, force: BLOW_FORCE[weight] * GUARDED_FORCE, height: 1 });
    if (findCharacter(target.heroId)) {
      const { hitStop } = IMPACTS.blocked;
      actor.hold(hitStop);
      if (attacker.freeze > 0) this.actors[by].hold(hitStop);
      this.drawnEffects.guard(target);
      return;
    }
    showGuard(this.sprites, { x, y: WORLD.ground - y });
    this.view.shake("light");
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
        const { heroId, weight, by } = event;
        const target = by === "left" ? "right" : "left";
        this.showHit(event);
        const height = (event.y - fighters[target].y) / HERO_HEIGHT;
        this.actors[target].hit({ weight, force: BLOW_FORCE[weight], height });
        const isLauncher = fighters[by].moveId === "uppercut";
        const isPower = weight === "power" || weight === "super";
        if (isPower || isLauncher) this.cut.strike();
        if (isPower) this.afflictions[target].start(heroId, LINGER_STEPS);
        break;
      }
      case "swing":
      case "power":
      case "super": {
        const fighter = fighters[event.side];
        this.children.bringToTop(this.actors[event.side].container);
        this.children.bringToTop(this.glow);
        this.children.bringToTop(sprites.layer);
        if (event.type === "super") this.star = fighter;
        if (event.moveId === "rush" || event.moveId === "airSlam") {
          const angle = event.moveId === "rush" ? 0 : Math.PI / 3;
          this.showSpeedLines(fighter, fighter.facing === 1 ? angle : Math.PI - angle);
        }
        if (event.type !== "swing") showPowerStart(this.getPowerScene(0), fighter);
        break;
      }
      case "leap":
        this.showSpeedLines(fighters[event.side], -Math.PI / 2);
        showDust(sprites, { x: fighters[event.side].x, y: WORLD.ground }, 0.5, 0);
        break;
      case "jump":
      case "land":
        if (event.type === "land") {
          this.actors[event.side].land(1);
          // Drawn landings raise their own dust.
          if (findCharacter(fighters[event.side].heroId)) break;
        }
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
        const point = { x: fighters[event.side].x, y: WORLD.ground };
        this.actors[event.side].land(event.speed / CRASH_SPEED);
        if (event.speed > CRASH_SPEED) {
          showCrash(sprites, point);
          this.view.shake("super");
          this.cut.strike();
        } else {
          if (!findCharacter(fighters[event.side].heroId)) showDust(sprites, point, 0.6, 0);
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
