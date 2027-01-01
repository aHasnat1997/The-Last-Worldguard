import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  Mesh,
  PlaneGeometry,
  Points,
  ShaderMaterial,
} from "three";

import { NOISE } from "../noise";

const STAR_COUNT = 1700;
/** The box in which the stars are, in units of the stage. */
const SPACE = { width: 90, height: 60, near: 12, far: -130 };
/** Keeps the way of the camera free. */
const WAY = 3;

const STAR_VERTEX = /* glsl */ `
attribute float size;
uniform float time;
uniform float pixels;
varying float shine;
void main() {
  vec4 spot = modelViewMatrix * vec4(position, 1.0);
  shine = 0.55 + 0.45 * sin(time * (0.6 + size) + position.x * 7.0);
  shine *= smoothstep(0.5, 5.0, -spot.z) * (1.0 - smoothstep(70.0, 120.0, -spot.z));
  gl_PointSize = clamp(size * pixels * 0.11 / -spot.z, 1.6, 18.0);
  gl_Position = projectionMatrix * spot;
}`;

const STAR_FRAGMENT = /* glsl */ `
uniform vec3 tint;
varying float shine;
void main() {
  float far = length(gl_PointCoord - 0.5) * 2.0;
  gl_FragColor = vec4(mix(vec3(1.0, 0.97, 0.92), tint, 0.35) * shine * pow(max(1.0 - far, 0.0), 1.6), 1.0);
}`;

const NEBULA_VERTEX = /* glsl */ `
varying vec2 place;
void main() {
  place = position.xy;
  gl_Position = vec4(position.xy, 1.0, 1.0);
}`;

const NEBULA_FRAGMENT = /* glsl */ `
uniform vec3 warm;
uniform vec3 cold;
uniform vec2 offset;
uniform float aspect;
uniform float time;
varying vec2 place;
${NOISE}
void main() {
  vec2 spot = vec2(place.x * aspect, place.y) * 0.9 + offset;
  float drift = clouds(spot * 1.3 + time * 0.008);
  float mist = clouds(spot * 1.7 + drift * 1.8 + 11.0);
  float streak = pow(mist, 2.4);
  vec3 color = vec3(0.022, 0.018, 0.024);
  color += cold * streak * 0.62;
  color += warm * pow(drift, 3.5) * 0.75;
  gl_FragColor = vec4(color, 1.0);
}`;

/** Space: stars that pass by, and colored mist far behind them. */
export class Sky {
  /** The stars. */
  readonly stars: Points<BufferGeometry, ShaderMaterial>;
  /** The mist. */
  readonly nebula: Mesh<PlaneGeometry, ShaderMaterial>;

  /**
   * Scatters the stars.
   *
   * @param warm - The color where the mist is thick.
   * @param cold - The color everywhere else.
   */
  constructor(warm: string, cold: string) {
    const spots = new Float32Array(STAR_COUNT * 3);
    const sizes = new Float32Array(STAR_COUNT);
    for (let index = 0; index < STAR_COUNT; index += 1) {
      const x = (Math.random() - 0.5) * SPACE.width;
      spots[index * 3] = x + Math.sign(x) * WAY;
      spots[index * 3 + 1] = (Math.random() - 0.5) * SPACE.height;
      spots[index * 3 + 2] = SPACE.near + Math.random() * (SPACE.far - SPACE.near);
      sizes[index] = 0.4 + Math.random() ** 4 * 2.4;
    }
    const geometry = new BufferGeometry();
    geometry.setAttribute("position", new BufferAttribute(spots, 3));
    geometry.setAttribute("size", new BufferAttribute(sizes, 1));
    this.stars = new Points(
      geometry,
      new ShaderMaterial({
        vertexShader: STAR_VERTEX,
        fragmentShader: STAR_FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: { time: { value: 0 }, pixels: { value: window.innerHeight }, tint: { value: new Color(warm) } },
      }),
    );
    this.nebula = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: NEBULA_VERTEX,
        fragmentShader: NEBULA_FRAGMENT,
        depthTest: false,
        depthWrite: false,
        uniforms: {
          warm: { value: new Color(warm) },
          cold: { value: new Color(cold) },
          offset: { value: [0, 0] },
          aspect: { value: 1 },
          time: { value: 0 },
        },
      }),
    );
    this.nebula.renderOrder = -10;
    this.nebula.frustumCulled = false;
    this.stars.frustumCulled = false;
  }

  /**
   * Lets the stars twinkle and the mist drift.
   *
   * @param time - Seconds.
   * @param aspect - The shape of the window.
   * @param x - How far the mist has moved to the left.
   * @param y - How far it has moved down.
   */
  update(time: number, aspect: number, x: number, y: number): void {
    const { nebula, stars } = this;
    Object.assign(nebula.material.uniforms, { offset: { value: [x, y] }, aspect: { value: aspect }, time: { value: time } });
    Object.assign(stars.material.uniforms, { time: { value: time } });
  }
}
