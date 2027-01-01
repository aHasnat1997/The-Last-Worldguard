import { AdditiveBlending, BufferAttribute, BufferGeometry, Color, NormalBlending, Points, ShaderMaterial } from "three";

import type { AirName } from "@/lib/scene-data";

/** How something in the air looks and moves. */
interface AirLook {
  /** How many pieces there are. */
  count: number;
  /** The color. */
  color: string;
  /** How big they are. */
  size: number;
  /** How far they move in a second: to the right, up, and towards the viewer. */
  wind: readonly [number, number, number];
  /** How far they swing from side to side. */
  sway: number;
  /** A round light, a line of rain, or a leaf that turns. */
  shape: "light" | "line" | "leaf";
}

const SHAPES = { light: 0, line: 1, leaf: 2 } as const;
/** The box in which everything floats. What leaves it on one side comes back on the other. */
const BOX = [15, 7.5, 12] as const;
const BOX_MIDDLE = [0, 1, -5] as const;

const LOOKS: Readonly<Record<AirName, AirLook>> = {
  fireflies: { count: 170, color: "#ffe08a", size: 0.11, wind: [0.06, 0.05, 0.1], sway: 0.7, shape: "light" },
  embers: { count: 260, color: "#ff8038", size: 0.07, wind: [0.25, 0.75, 0.2], sway: 0.35, shape: "light" },
  moondust: { count: 260, color: "#c3a6ff", size: 0.06, wind: [0.08, -0.08, 0.1], sway: 0.4, shape: "light" },
  sand: { count: 320, color: "#ffc07a", size: 0.045, wind: [1.5, 0.08, 0.1], sway: 0.25, shape: "light" },
  bloodglass: { count: 150, color: "#ff5570", size: 0.11, wind: [0.1, -0.16, 0.1], sway: 0.3, shape: "leaf" },
  snow: { count: 420, color: "#f2faff", size: 0.07, wind: [-0.3, -0.55, 0.1], sway: 0.4, shape: "light" },
  void: { count: 220, color: "#9a70ff", size: 0.08, wind: [0, 0.22, 0], sway: 0.25, shape: "light" },
  feathers: { count: 90, color: "#fffaf0", size: 0.17, wind: [0.12, -0.24, 0.1], sway: 0.6, shape: "leaf" },
  storm: { count: 420, color: "#b9cbe0", size: 0.42, wind: [-1.1, -9, 0], sway: 0, shape: "line" },
  incense: { count: 170, color: "#ffeab8", size: 0.08, wind: [0.05, 0.14, 0.06], sway: 0.5, shape: "light" },
};

const VERTEX = /* glsl */ `
attribute vec4 seed;
uniform vec3 wind;
uniform float sway;
uniform float size;
uniform float time;
uniform float pixels;
varying float shine;
varying float turn;
const vec3 BOX = vec3(${BOX.map((side) => side.toFixed(2)).join(", ")});
const vec3 MIDDLE = vec3(${BOX_MIDDLE.map((side) => side.toFixed(2)).join(", ")});
void main() {
  float pace = 0.6 + 0.8 * seed.w;
  vec3 spot = seed.xyz + wind * time * pace / BOX;
  spot = (fract(spot) - 0.5) * BOX + MIDDLE;
  spot.x += sin(time * pace + seed.y * 40.0) * sway;
  spot.y += cos(time * pace * 0.7 + seed.x * 40.0) * sway * 0.4;
  vec4 seen = modelViewMatrix * vec4(spot, 1.0);
  shine = smoothstep(0.2, 1.4, -seen.z) * (0.45 + 0.55 * sin(time * (1.0 + seed.w * 2.0) + seed.x * 50.0) * 0.5 + 0.28);
  turn = time * pace * 1.3 + seed.y * 6.28;
  gl_PointSize = min(size * (0.6 + seed.w) * pixels / -seen.z, 90.0);
  gl_Position = projectionMatrix * seen;
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 color;
uniform float shape;
uniform float strength;
varying float shine;
varying float turn;
void main() {
  vec2 spot = gl_PointCoord * 2.0 - 1.0;
  float cover;
  if (shape < 0.5) {
    float far = length(spot);
    cover = pow(max(1.0 - far, 0.0), 2.0) + smoothstep(0.28, 0.1, far) * 0.6;
  } else if (shape < 1.5) {
    cover = smoothstep(0.045, 0.0, abs(spot.x - spot.y * 0.12)) * (1.0 - abs(spot.y)) * 0.4;
  } else {
    vec2 leaf = mat2(cos(turn), -sin(turn), sin(turn), cos(turn)) * spot;
    cover = smoothstep(1.0, 0.75, length(leaf * vec2(1.1, 3.2 + 2.0 * sin(turn * 0.7))));
  }
  gl_FragColor = vec4(color, cover * shine * strength);
}`;

/** What floats in the air of a place: embers, snow, feathers, rain. */
export class Air extends Points<BufferGeometry, ShaderMaterial> {
  /**
   * Scatters the pieces.
   *
   * @param name - What it is.
   * @param isSmall - Draws half as much, for phones.
   */
  constructor(name: AirName, isSmall: boolean) {
    const look = LOOKS[name];
    const count = Math.round(look.count * (isSmall ? 0.5 : 1));
    const geometry = new BufferGeometry();
    const seeds = Float32Array.from({ length: count * 4 }, () => Math.random());
    geometry.setAttribute("seed", new BufferAttribute(seeds, 4));
    // Never read, because the shader places the pieces, but three.js counts them here.
    geometry.setAttribute("position", new BufferAttribute(new Float32Array(count * 3), 3));
    super(
      geometry,
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: look.shape === "leaf" ? NormalBlending : AdditiveBlending,
        uniforms: {
          color: { value: new Color(look.color) },
          wind: { value: look.wind },
          sway: { value: look.sway },
          size: { value: look.size },
          shape: { value: SHAPES[look.shape] },
          strength: { value: 1 },
          time: { value: 0 },
          pixels: { value: window.innerHeight },
        },
      }),
    );
    this.frustumCulled = false;
    this.renderOrder = 5;
  }

  /**
   * Lets it float.
   *
   * @param time - Seconds.
   * @param strength - How clearly it can be seen.
   */
  update(time: number, strength = 1): void {
    Object.assign(this.material.uniforms, { time: { value: time }, strength: { value: strength } });
  }
}
