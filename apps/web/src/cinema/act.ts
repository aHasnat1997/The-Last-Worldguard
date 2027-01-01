import { Color, MathUtils, PerspectiveCamera, Scene } from "three";

import type { TextureBundle } from "./textures";

/** The window, as far as scenes care about it. */
export interface View {
  /** Width divided by height. */
  aspect: number;
  /** Whether it is higher than wide, such as a phone. Figures then stand in the middle, above the text. */
  isTall: boolean;
  /** Where the mouse is, from -1 to 1. Always 0 on touch screens. */
  pointer: { x: number; y: number };
}

/** One moment of a scene. */
export interface Moment {
  /** How far the reader has scrolled through it: 0 at its start, 1 at its end, and beyond both while it comes and goes. */
  progress: number;
  /** Seconds since the page was opened. */
  time: number;
  /** Seconds since the last picture. */
  seconds: number;
  /** The window. */
  view: View;
}

/** What a scene gets to work with. */
export interface ActTools {
  /** Loads its pictures. */
  textures: TextureBundle;
  /** Whether the device is small, and should get small pictures. */
  isSmall: boolean;
}

const LENS = 40;
const WIDE = 16 / 9;
const DEGREES = 180 / Math.PI;
const NEAR = 0.05;
const FAR = 220;

/** One scene behind one part of the page. */
export abstract class Act {
  /** What is in it. */
  readonly scene = new Scene();
  /** Who looks at it. */
  readonly camera = new PerspectiveCamera(LENS, WIDE, NEAR, FAR);
  /** Done when all pictures are there. */
  abstract readonly ready: Promise<unknown>;
  /** The color in which it burns into view. */
  readonly glow = new Color();

  /**
   * Starts with an empty scene.
   *
   * @param tools - Loads pictures.
   */
  constructor(protected readonly tools: ActTools) {}

  /**
   * Moves everything to where it belongs at a moment.
   *
   * @param moment - The moment.
   */
  abstract update(moment: Moment): void;

  /** Frees the memory of the graphics card. */
  dispose(): void {
    this.scene.traverse((thing) => {
      if ("geometry" in thing) (thing.geometry as { dispose: () => void }).dispose();
      if ("material" in thing) (thing.material as { dispose: () => void }).dispose();
    });
    this.tools.textures.dispose();
  }

  /**
   * Fits the camera to the window. A painting of 16 to 9 always fills it: on
   * wider windows the view gets lower, and on narrower ones the sides are cut off.
   *
   * @param aspect - The shape of the window.
   */
  protected fitCamera(aspect: number): void {
    const half = Math.tan(MathUtils.degToRad(LENS / 2));
    this.camera.aspect = aspect;
    this.camera.fov = aspect > WIDE ? 2 * Math.atan((half * WIDE) / aspect) * DEGREES : LENS;
    this.camera.updateProjectionMatrix();
  }
}
