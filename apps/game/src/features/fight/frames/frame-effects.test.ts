import { DRAWN_HEROES } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";
import { describe, expect, it } from "vitest";

import { createFighter } from "../engine/fighter";
import { getMove } from "../engine/moves";
import type { Shot } from "../engine/types";

import { createFrameEffects } from "./frame-effects";
import type { FrameArt } from "./frame-loader";

/** Stands in for a picture on the stage. */
class FakeImage {
  isVisible = false;
  drawing = "";
  width = 1;
  scaleX = 1;

  // These only allow calls in a row, as the real ones do.
  setOrigin = () => this;
  setPosition = () => this;
  setScale = () => this;
  setAlpha = () => this;
  setRotation = () => this;
  setTexture = (_key: string, name: string) => {
    this.drawing = name;
    return this;
  };
  setVisible = (isVisible: boolean) => {
    this.isVisible = isVisible;
    return this;
  };
}

/**
 * Creates the effects of Himani on a stage that is not drawn.
 *
 * @returns The effects, and a way to count the visible pictures with a drawing.
 */
function setup() {
  const images: FakeImage[] = [];
  const scene = {
    textures: { exists: () => true },
    add: {
      image: () => {
        const image = new FakeImage();
        images.push(image);
        return image;
      },
    },
  } as unknown as Phaser.Scene;
  const layer = { add: () => null } as unknown as Phaser.GameObjects.Container;
  const art = { hero: DRAWN_HEROES.himani } as unknown as FrameArt;
  const effects = createFrameEffects(scene, { front: layer, back: layer }, [art]);
  const count = (name: string) =>
    images.filter(({ isVisible, drawing }) => isVisible && drawing === name).length;
  return { effects, count };
}

const HAND = { x: 0, y: 300 };

describe("createFrameEffects", () => {
  const shot = { id: 1, side: "left", heroId: "himani", facing: 1, data: { altitude: 100 } } as Shot;

  it("opens the ground again and again where a wave runs", () => {
    const { effects, count } = setup();
    for (const x of [100, 120, 200, 300]) {
      effects.showShots([{ ...shot, moveId: "super", x, age: 20 }]);
      effects.update(1);
    }
    expect(count("eruption")).toBe(3);
    expect(count("projectile")).toBe(0);
  });

  it("shows a flying shot once it has left the hand", () => {
    const { effects, count } = setup();
    effects.showShots([{ ...shot, moveId: "shot", x: 100, age: 0 }]);
    effects.update(1);
    expect(count("projectile")).toBe(0);
    effects.showShots([{ ...shot, moveId: "shot", x: 150, age: 10 }]);
    effects.update(1);
    expect(count("projectile")).toBe(1);
    effects.showShots([]);
    effects.update(1);
    expect(count("projectile")).toBe(0);
  });

  it("lets the spikes of a rising power break out one after the other", () => {
    const { effects, count } = setup();
    const { startup } = getMove("himani", "rising");
    const attack = { ...createFighter("himani", "left"), mode: "attack", moveId: "rising" } as const;
    effects.show({ ...attack, age: startup - 1 }, HAND);
    effects.show({ ...attack, age: startup }, HAND);
    effects.update(1);
    expect(count("eruption")).toBe(1);
    // An effect that waits is shown one update after its time has come.
    for (let step = 0; step < 8; step += 1) effects.update(1);
    expect(count("eruption")).toBe(3);
  });
});
