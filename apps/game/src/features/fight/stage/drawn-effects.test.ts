import type { AnimationEventType, AnimationName } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";
import { describe, expect, it } from "vitest";

import { createFighter } from "../engine/fighter";
import type { Shot } from "../engine/types";

import type { ActorView } from "./actor";
import { createDrawnEffects } from "./drawn-effects";

/** Stands in for a picture on the stage. Only whether it is visible matters here. */
class FakeSprite {
  isVisible = false;
  scaleX = 1;

  // These only allow calls in a row, as the real ones do.
  setTexture = () => this;
  setOrigin = () => this;
  setPosition = () => this;
  setFrame = () => this;
  setScale = (x: number) => {
    this.scaleX = x;
    return this;
  };
  setVisible = (isVisible: boolean) => {
    this.isVisible = isVisible;
    return this;
  };
}

/**
 * Creates the effects on a stage that is not drawn.
 *
 * @returns The effects and the pictures they use.
 */
function setup() {
  const sprites: FakeSprite[] = [];
  const scene = {
    textures: { addSpriteSheet: () => null },
    add: {
      sprite: () => {
        const sprite = new FakeSprite();
        sprites.push(sprite);
        return sprite;
      },
    },
  } as unknown as Phaser.Scene;
  const layer = { add: () => null } as unknown as Phaser.GameObjects.Container;
  const effects = createDrawnEffects(scene, { front: layer, back: layer }, []);
  return { effects, sprites, countVisible: () => sprites.filter((s) => s.isVisible).length };
}

const POINT = { x: 0, y: 0 };
const createView = (animation: AnimationName, ...types: AnimationEventType[]): ActorView => ({
  animation,
  events: types.map((type) => ({ type, frame: 0 })),
  tips: {
    frontHand: POINT,
    frontFist: POINT,
    backHand: POINT,
    frontFoot: POINT,
    backFoot: POINT,
    chest: POINT,
  },
});
const LONG = 600;

describe("createDrawnEffects", () => {
  const fighter = createFighter("ronjoy", "left");

  it("keeps an aura until the shot is released", () => {
    const { effects, countVisible } = setup();
    effects.show(fighter, createView("special_attack", "charge_start"));
    effects.update(LONG);
    effects.show(fighter, createView("special_attack"));
    effects.update(1);
    expect(countVisible()).toBe(1);
    effects.show(fighter, createView("special_attack", "attack_start"));
    effects.update(1);
    expect(countVisible()).toBe(0);
  });

  it("removes the aura when a blow interrupts the attack", () => {
    const { effects, countVisible } = setup();
    effects.show(fighter, createView("special_attack", "charge_start"));
    effects.show(fighter, createView("hit_reaction", "hit"));
    effects.update(1);
    expect(countVisible()).toBe(0);
  });

  it("removes single effects when they are over, and uses their pictures again", () => {
    const { effects, sprites, countVisible } = setup();
    effects.show(fighter, createView("attack_light", "impact"));
    expect(countVisible()).toBe(1);
    // The last picture is shown for its whole time before the next update removes it.
    effects.update(LONG);
    effects.update(1);
    expect(countVisible()).toBe(0);
    effects.show({ ...fighter, facing: -1 }, createView("attack_light", "impact"));
    expect(sprites).toHaveLength(1);
    expect(sprites[0]?.scaleX).toBeLessThan(0);
  });

  it("shows a shot only while the rules know it", () => {
    const { effects, countVisible } = setup();
    const shot = { id: 1, heroId: "ronjoy", x: 0, facing: 1, data: { altitude: 100 } } as Shot;
    effects.showShots([shot]);
    effects.update(LONG);
    effects.showShots([{ ...shot, x: 50 }]);
    effects.update(1);
    expect(countVisible()).toBe(1);
    effects.showShots([]);
    effects.update(1);
    expect(countVisible()).toBe(0);
  });

  it("hides a shot until it has left the weapon", () => {
    const { effects, countVisible } = setup();
    const view = createView("special_attack");
    const tips = { ...view.tips, frontHand: { x: 100, y: 0 } };
    effects.show(createFighter("surjo", "left"), { ...view, tips });
    const shot = { id: 1, side: "left", heroId: "surjo", facing: 1, data: { altitude: 100 } } as Shot;
    effects.showShots([{ ...shot, x: 60 }]);
    expect(countVisible()).toBe(0);
    effects.showShots([{ ...shot, x: 110 }]);
    expect(countVisible()).toBe(1);
  });

  it("leaves the ice wave to the ground, but shows the flying shot", () => {
    const { effects, countVisible } = setup();
    const shot = { id: 1, side: "left", heroId: "himani", x: 0, facing: 1, data: { altitude: 100 } } as Shot;
    effects.showShots([{ ...shot, moveId: "super" }]);
    expect(countVisible()).toBe(0);
    effects.showShots([{ ...shot, moveId: "shot" }]);
    expect(countVisible()).toBe(1);
  });

  it("raises dust where a body meets the ground, and sparks at a guard", () => {
    const { effects, countVisible } = setup();
    for (const animation of ["landing", "knockdown", "death"] as const) {
      effects.show(fighter, createView(animation, "ground_contact"));
      effects.update(1);
      expect(countVisible()).toBe(1);
      effects.update(LONG);
      effects.update(1);
      expect(countVisible()).toBe(0);
    }
    effects.guard(fighter);
    effects.update(1);
    expect(countVisible()).toBe(1);
    effects.update(LONG);
    effects.update(1);
    expect(countVisible()).toBe(0);
  });
});
