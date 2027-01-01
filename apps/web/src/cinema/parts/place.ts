import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial } from "three";

import type { PlaceArt } from "@/lib/scene-data";

import type { ActTools } from "../act";
import { rise } from "../timeline";

const HALF_LENS = Math.tan((20 * Math.PI) / 180);
const WIDE = 16 / 9;
/** How far away the back of the place is. */
const BACK = 12;
/** Where the floor ends in the paintings, from -1 at the bottom to 1 at the top. */
const FLOOR_END = -0.36;
/** How far the painting goes on beyond its edges, mirrored, for when the camera moves sideways. */
const REACH = { side: 1.5, bottom: -1.3, top: 1.4 };
const GRID = { x: 72, y: 72 };

/** The height of the floor on the stage. The camera of the painting is at 0. */
export const FLOOR = FLOOR_END * HALF_LENS * BACK;

/**
 * Guesses how far away a point of a painting is. All ten have the same build:
 * a floor in front, walls or rocks at the sides, and the sky at the back.
 *
 * @param across - From -1 at the left edge to 1 at the right one.
 * @param up - From -1 at the bottom to 1 at the top.
 * @returns The distance from the painter.
 */
export function guessDepth(across: number, up: number): number {
  if (up < FLOOR_END) return (BACK * FLOOR_END) / up;
  const sides = rise(0.5, 1.1, Math.abs(across)) * rise(FLOOR_END, FLOOR_END + 0.3, up);
  return BACK * (1 - 0.34 * sides) * (1 + 0.55 * rise(-0.1, 0.9, up));
}

/**
 * Builds the shape onto which the painting is projected. Seen from 0 it looks
 * exactly like the painting. From anywhere else, near things pass far ones.
 *
 * @returns The shape.
 */
function buildShape(): BufferGeometry {
  const spots: number[] = [];
  const corners: number[] = [];
  const faces: number[] = [];
  for (let row = 0; row <= GRID.y; row += 1) {
    for (let column = 0; column <= GRID.x; column += 1) {
      const across = (column / GRID.x) * 2 * REACH.side - REACH.side;
      const up = REACH.bottom + (row / GRID.y) * (REACH.top - REACH.bottom);
      const depth = guessDepth(across, up);
      spots.push(across * HALF_LENS * WIDE * depth, up * HALF_LENS * depth, -depth);
      corners.push((across + 1) / 2, (up + 1) / 2);
      if (row === GRID.y || column === GRID.x) continue;
      const here = row * (GRID.x + 1) + column;
      const above = here + GRID.x + 1;
      faces.push(here, here + 1, above, above, here + 1, above + 1);
    }
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position", new BufferAttribute(new Float32Array(spots), 3));
  shape.setAttribute("uv", new BufferAttribute(new Float32Array(corners), 2));
  shape.setIndex(faces);
  return shape;
}

const VERTEX = /* glsl */ `
varying vec2 place;
void main() {
  place = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D picture;
uniform float light;
varying vec2 place;
void main() {
  vec3 paint = texture2D(picture, place).rgb;
  // Beyond the painting it gets dark, so nobody notices the mirror.
  vec2 beyond = max(abs(place - 0.5) - 0.5, 0.0);
  float near = 1.0 - smoothstep(0.0, 0.2, max(beyond.x, beyond.y));
  gl_FragColor = vec4(paint * light * near, 1.0);
}`;

/** A painted place that the camera can walk into. */
export class Place extends Mesh<BufferGeometry, ShaderMaterial> {
  /** Done when the painting is there. */
  readonly ready: Promise<void>;

  /**
   * Builds the place.
   *
   * @param art - The painting.
   * @param tools - Loads it.
   */
  constructor(art: PlaceArt, tools: ActTools) {
    super(
      buildShape(),
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        uniforms: { picture: { value: null }, light: { value: 1 } },
      }),
    );
    this.renderOrder = -2;
    this.ready = tools.textures.load(tools.isSmall ? art.small : art.picture).then((picture) => {
      if (this.material.uniforms.picture) this.material.uniforms.picture.value = picture;
    });
  }

  /**
   * Makes the place lighter or darker.
   *
   * @param light - 1 is as painted.
   */
  setLight(light: number): void {
    if (this.material.uniforms.light) this.material.uniforms.light.value = light;
  }
}
