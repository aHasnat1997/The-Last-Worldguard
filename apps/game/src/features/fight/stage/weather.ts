import * as Phaser from "phaser";

import type { AirName } from "@/lib/data/grounds";

import { AIRS, createMotes, getLightning, placeMote, type MoteShape } from "./air";
import { WORLD } from "./camera";

/** The side of a mote's picture in pixels. */
const SIDE = 64;
const HALF = SIDE / 2;
/** How much of the camera's movement the farthest motes follow. */
const FAR_FOLLOW = 0.35;
/** In front of the fighters, whose order changes during a fight. */
const FRONT_DEPTH = 1;
const WHITE = 0xffffff;

/**
 * Fills a soft round spot.
 *
 * @param pen - Draws on the picture.
 * @param core - How much of it is bright, from 0 to 1.
 */
function paintSpot(pen: CanvasRenderingContext2D, core: number): void {
  const light = pen.createRadialGradient(HALF, HALF, 0, HALF, HALF, HALF);
  light.addColorStop(0, "#fff");
  light.addColorStop(core, "rgb(255 255 255 / 0.85)");
  light.addColorStop(1, "rgb(255 255 255 / 0)");
  pen.fillStyle = light;
  pen.fillRect(0, 0, SIDE, SIDE);
}

/**
 * Fills a shape.
 *
 * @param pen - Draws on the picture.
 * @param path - The outline as SVG path data.
 */
function paintPath(pen: CanvasRenderingContext2D, path: string): void {
  pen.fillStyle = "#fff";
  pen.fill(new Path2D(path));
}

const PAINTERS: Readonly<Record<MoteShape, (pen: CanvasRenderingContext2D) => void>> = {
  glow: (pen) => paintSpot(pen, 0.18),
  flake: (pen) => paintSpot(pen, 0.55),
  shard: (pen) => paintPath(pen, "M4 34 L26 20 L60 30 L34 44 Z"),
  feather: (pen) => {
    paintPath(pen, "M2 40 Q18 34 26 26 Q42 14 62 22 Q54 36 40 38 L36 34 L34 40 Q22 42 2 41 Z");
    // The quill, drawn as a thin gap.
    pen.globalCompositeOperation = "destination-out";
    pen.lineWidth = 1.5;
    pen.stroke(new Path2D("M14 38 Q36 34 56 24"));
  },
  streak: (pen) => {
    const light = pen.createLinearGradient(0, 0, SIDE, 0);
    light.addColorStop(0, "rgb(255 255 255 / 0)");
    light.addColorStop(0.8, "#fff");
    light.addColorStop(1, "rgb(255 255 255 / 0)");
    pen.fillStyle = light;
    pen.fillRect(0, HALF - 1, SIDE, 2);
  },
};

/** What moves in the air of a place. */
export interface Weather {
  /**
   * Moves everything on.
   *
   * @param air - What floats in the place of the current round, if anything.
   * @param steps - Steps since the last picture.
   */
  update: (air: AirName | undefined, steps: number) => void;
}

/**
 * Lets embers, snow or dust drift through a place. It is only for the eye and
 * never touches the rules. Most of it is behind the fighters. Add it right
 * after the backdrop.
 *
 * @param scene - The scene it belongs to.
 * @param isCalm - Whether the player asked for less motion. The air is then empty.
 * @returns The controls.
 */
export function createWeather(scene: Phaser.Scene, isCalm: boolean): Weather {
  if (isCalm) return { update: () => undefined };

  for (const [shape, paint] of Object.entries(PAINTERS)) {
    const pen = scene.textures.createCanvas(`mote-${shape}`, SIDE, SIDE);
    if (!pen) continue;
    paint(pen.context);
    pen.refresh();
  }
  const middle = { x: WORLD.width / 2, y: WORLD.height / 2 };
  const flash = scene.add
    .rectangle(middle.x, middle.y, WORLD.width, WORLD.height, WHITE)
    .setBlendMode(Phaser.BlendModes.ADD)
    .setVisible(false);
  const back = scene.add.container();
  const front = scene.add.container().setDepth(FRONT_DEPTH);
  const motes = createMotes(Math.random).map((mote) => {
    const picture = scene.make.image({ key: "mote-glow" }, false);
    (mote.isFront ? front : back).add(picture);
    return { mote, picture };
  });
  let shown: AirName | undefined;
  let clock = 0;

  /**
   * Gives everything the look of another place.
   *
   * @param name - What floats there, if anything.
   */
  const dress = (name: AirName | undefined) => {
    shown = name;
    motes.forEach(({ mote, picture }, index) => {
      const air = name && AIRS[name];
      picture.setVisible(air !== undefined && index < air.count);
      if (!air) return;
      const color = air.colors[Math.floor(mote.hue * air.colors.length)] ?? WHITE;
      picture.setTexture(`mote-${air.shape}`).setTint(color);
      picture.setBlendMode(air.glows ? Phaser.BlendModes.ADD : Phaser.BlendModes.NORMAL);
    });
  };
  dress(undefined);

  return {
    update: (name, steps) => {
      if (name !== shown) dress(name);
      if (!name) {
        flash.setVisible(false);
        return;
      }
      clock += steps;
      const air = AIRS[name];
      const { width, scrollX } = scene.cameras.main;
      const shift = (scrollX + width / 2 - middle.x) * FAR_FOLLOW;
      for (const { mote, picture } of motes.slice(0, air.count)) {
        const { x, y, size, angle, alpha } = placeMote(air, mote, clock);
        picture.setPosition(x + shift * (1 - mote.nearness), y);
        picture.setRotation(angle).setScale(size / SIDE).setAlpha(alpha);
      }
      const light = name === "storm" ? getLightning(clock) : 0;
      flash.setVisible(light > 0).setAlpha(light);
    },
  };
}
