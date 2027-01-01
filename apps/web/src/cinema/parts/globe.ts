import {
  AdditiveBlending,
  BackSide,
  Color,
  DoubleSide,
  Group,
  Mesh,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  Vector3,
  type IUniform,
} from "three";

import type { GlobeArt } from "@/lib/scene-data";

import type { ActTools } from "../act";
import { NOISE } from "../noise";

const TURN_SPEED = 0.05;
const TILT = { x: 0.24, z: -0.3 };
const AIR_SIZE = 1.16;
const RING = { inner: 1.45, outer: 1.95, tilt: 1.25 };
const FINENESS = 64;

const BALL_VERTEX = /* glsl */ `
varying vec2 place;
varying vec3 facing;
varying vec3 toViewer;
void main() {
  place = uv;
  vec4 spot = modelMatrix * vec4(position, 1.0);
  facing = normalize(mat3(modelMatrix) * normal);
  toViewer = normalize(cameraPosition - spot.xyz);
  gl_Position = projectionMatrix * viewMatrix * spot;
}`;

const BALL_FRAGMENT = /* glsl */ `
uniform sampler2D map;
uniform vec3 sun;
uniform vec3 glow;
uniform float fade;
uniform float heart;
varying vec2 place;
varying vec3 facing;
varying vec3 toViewer;
${NOISE}
void main() {
  vec3 paint = texture2D(map, place).rgb;
  float grey = dot(paint, vec3(0.3, 0.59, 0.11));
  // The Fading takes the color first, and then the light.
  paint = mix(paint, vec3(grey) * vec3(0.5, 0.47, 0.45), fade);
  float lamp = dot(normalize(facing), normalize(sun));
  float lit = 0.05 + 0.6 * smoothstep(-0.15, 0.3, lamp) + 0.55 * smoothstep(0.25, 0.85, lamp);
  float rim = pow(1.0 - max(dot(normalize(facing), normalize(toViewer)), 0.0), 2.6);
  vec3 color = paint * lit + glow * rim * (0.15 + smoothstep(-0.5, 0.6, lamp)) * (1.0 - fade * 0.85);
  // Veins of light, before an avatar is born.
  if (heart > 0.0) {
    float vein = 1.0 - smoothstep(0.0, 0.07, abs(clouds(place * vec2(14.0, 7.0)) - 0.5));
    color += (glow * 1.2 + 0.3) * vein * heart;
  }
  gl_FragColor = vec4(color, 1.0);
}`;

const AIR_FRAGMENT = /* glsl */ `
uniform vec3 sun;
uniform vec3 glow;
uniform float fade;
varying vec3 facing;
varying vec3 toViewer;
void main() {
  float thickness = max(-dot(normalize(facing), normalize(toViewer)), 0.0);
  float lamp = smoothstep(-0.7, 0.7, dot(normalize(facing), normalize(sun)));
  float air = pow(thickness, 3.2) * 1.5 * (0.15 + lamp) * (1.0 - fade * 0.9);
  gl_FragColor = vec4(glow * air, air);
}`;

const RING_VERTEX = /* glsl */ `
varying vec2 spot;
void main() {
  spot = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const RING_FRAGMENT = /* glsl */ `
uniform vec3 glow;
uniform float fade;
varying vec2 spot;
${NOISE}
void main() {
  float far = length(spot);
  float turn = atan(spot.y, spot.x);
  float band = smoothstep(1.47, 1.55, far) * (1.0 - smoothstep(1.84, 1.93, far));
  float crumbs = clouds(vec2(cos(turn), sin(turn)) * 7.0 + far * 9.0);
  float gaps = cloud(vec2(cos(turn), sin(turn)) * 1.7 + 4.0);
  float solid = band * 0.72 + (crumbs - 0.5) * 1.3 - smoothstep(0.5, 0.75, gaps) * 0.6;
  float cover = smoothstep(0.42, 0.46, solid) * band;
  if (cover < 0.01) discard;
  vec3 stone = mix(vec3(0.26, 0.22, 0.2), glow, 0.3) * (0.45 + crumbs * 0.8);
  gl_FragColor = vec4(stone * (1.0 - fade * 0.7), cover);
}`;

/** A planet with air and a broken ring, like the ring every hero carries. */
export class Globe extends Group {
  /** Done when the map is there. */
  readonly ready: Promise<void>;
  private readonly ball: Mesh<SphereGeometry, ShaderMaterial>;
  private readonly ring: Mesh<RingGeometry, ShaderMaterial>;
  private readonly shared: {
    /** Where the light comes from. */
    sun: IUniform<Vector3>;
    /** The color of the air. */
    glow: IUniform<Color>;
    /** How much the Fading has taken. */
    fade: IUniform<number>;
  };

  /**
   * Builds the ball, its air and its ring.
   *
   * @param art - The map and the color.
   * @param radius - The size.
   * @param tools - Loads the map.
   */
  constructor(art: GlobeArt, radius: number, tools: ActTools) {
    super();
    this.shared = {
      sun: { value: new Vector3(-0.6, 0.5, 0.6) },
      glow: { value: new Color(art.glow) },
      fade: { value: 0 },
    };
    const map: IUniform = { value: null };
    this.ball = new Mesh(
      new SphereGeometry(1, FINENESS, FINENESS / 2),
      new ShaderMaterial({
        vertexShader: BALL_VERTEX,
        fragmentShader: BALL_FRAGMENT,
        uniforms: { ...this.shared, map, heart: { value: 0 } },
      }),
    );
    const air = new Mesh(
      new SphereGeometry(AIR_SIZE, FINENESS, FINENESS / 2),
      new ShaderMaterial({
        vertexShader: BALL_VERTEX,
        fragmentShader: AIR_FRAGMENT,
        uniforms: this.shared,
        side: BackSide,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
      }),
    );
    this.ring = new Mesh(
      new RingGeometry(RING.inner, RING.outer, FINENESS * 2, 1),
      new ShaderMaterial({
        vertexShader: RING_VERTEX,
        fragmentShader: RING_FRAGMENT,
        uniforms: this.shared,
        side: DoubleSide,
        transparent: true,
      }),
    );
    this.ring.rotation.x = -RING.tilt;
    this.add(this.ball, air, this.ring);
    this.rotation.set(TILT.x, 0, TILT.z);
    this.scale.setScalar(radius);
    this.ready = tools.textures.load(art.map).then((texture) => {
      map.value = texture;
    });
  }

  /**
   * Turns the planet and sets how alive it is.
   *
   * @param state - The moment.
   * @param state.time - Seconds, for the turning.
   * @param state.turn - Turned further by the reader, in radians.
   * @param state.fade - 1 when the Fading has taken everything.
   * @param state.heart - How strongly light breaks out of it.
   */
  setState({ time, turn = 0, fade = 0, heart = 0 }: { time: number; turn?: number; fade?: number; heart?: number }): void {
    this.ball.rotation.y = time * TURN_SPEED + turn;
    this.ring.rotation.z = time * TURN_SPEED * 0.6;
    this.shared.fade.value = fade;
    if (this.ball.material.uniforms.heart) this.ball.material.uniforms.heart.value = heart;
  }

  /**
   * Moves the sun of this planet.
   *
   * @param x - To the right.
   * @param y - Up.
   * @param z - Towards the viewer. Below 0 only the edge is lit.
   */
  setSun(x: number, y: number, z: number): void {
    this.shared.sun.value.set(x, y, z);
  }
}
