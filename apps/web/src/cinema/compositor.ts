import {
  Color,
  LinearMipmapLinearFilter,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  ShaderMaterial,
  WebGLRenderTarget,
  type WebGLRenderer,
} from "three";

import type { Act } from "./act";
import { NOISE } from "./noise";

const VERTEX = /* glsl */ `
varying vec2 place;
void main() {
  place = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D first;
uniform sampler2D second;
uniform float firstLight;
uniform float secondLight;
uniform float blend;
uniform float aspect;
uniform float time;
uniform float rush;
uniform vec3 glow;
varying vec2 place;
${NOISE}

// Bright parts shine into their surroundings. The smaller copies that the
// graphics card makes anyway are the blur, so this costs almost nothing.
vec3 shine(sampler2D picture, vec2 spot) {
  vec3 light = textureLod(picture, spot, 3.0).rgb * 0.45
    + textureLod(picture, spot, 4.5).rgb * 0.35
    + textureLod(picture, spot, 6.0).rgb * 0.3;
  return pow(max(light - 0.4, 0.0), vec3(1.25)) * 0.62;
}

vec3 look(sampler2D picture, vec2 spot, float light) {
  // At high speed the colors come apart at the edges.
  vec2 apart = (spot - 0.5) * rush * 0.012;
  vec3 color = vec3(
    texture2D(picture, spot + apart).r,
    texture2D(picture, spot).g,
    texture2D(picture, spot - apart).b
  );
  return (color + shine(picture, spot)) * light;
}

void main() {
  vec3 color;
  if (blend <= 0.0) {
    color = look(first, place, firstLight);
  } else {
    // The old scene burns away from below, and the new one is behind it.
    vec2 middle = place - 0.5;
    float paper = clouds(vec2(place.x * aspect, place.y) * 4.5) * 0.5 + clouds(vec2(place.x * aspect, place.y) * 15.0) * 0.12;
    float front = blend * 1.75 - place.y * 0.95 - paper;
    float burnt = smoothstep(0.0, 0.02, front);
    color = look(first, middle * (1.0 - blend * 0.16) + 0.5, firstLight) * (1.0 - burnt);
    color += look(second, middle * (1.14 - blend * 0.14) + 0.5, secondLight) * burnt;
    float ember = exp(-abs(front) * 36.0) * smoothstep(0.0, 0.06, blend) * (1.0 - smoothstep(0.94, 1.0, blend));
    color += (glow + 0.06) * ember * 1.1;
    color *= mix(1.0, 0.25, smoothstep(0.0, -0.13, front) * (1.0 - smoothstep(-0.13, -0.3, front)) * step(front, 0.0));
  }
  float far = length((place - 0.5) * vec2(1.05, 1.0));
  color *= 1.0 - smoothstep(0.42, 0.95, far) * 0.62;
  color += (scatter(place * 917.0 + fract(time) * 31.0) - 0.5) * 0.028;
  gl_FragColor = vec4(color, 1.0);
}`;

/** What is on the stage right now. */
export interface Composition {
  /** The scene the reader is in, or nothing while its pictures are on their way. */
  first: Act | null;
  /** How far its pictures have arrived, from dark to light. */
  firstLight: number;
  /** The next scene, while one burns into the other. Nothing when it is not ready. */
  second: Act | null;
  /** How far the pictures of the next one have arrived. */
  secondLight: number;
  /** How far the next scene has burned through, from 0 to 1. */
  blend: number;
  /** Seconds since the page was opened. */
  time: number;
  /** How fast the reader scrolls, from 0 to 1. */
  rush: number;
}

const SAMPLES = 4;

/** Puts one or two scenes together into the final picture, with glow, grain and dark corners. */
export class Compositor {
  private readonly targets: readonly [WebGLRenderTarget, WebGLRenderTarget];
  private readonly camera = new OrthographicCamera();
  private readonly screen: Mesh<PlaneGeometry, ShaderMaterial>;

  /**
   * Prepares the two pictures that are put together.
   *
   * @param renderer - Draws the stage.
   */
  constructor(private readonly renderer: WebGLRenderer) {
    const makeTarget = () =>
      new WebGLRenderTarget(1, 1, { samples: SAMPLES, generateMipmaps: true, minFilter: LinearMipmapLinearFilter });
    this.targets = [makeTarget(), makeTarget()];
    this.screen = new Mesh(
      new PlaneGeometry(2, 2),
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        depthTest: false,
        uniforms: {
          first: { value: this.targets[0].texture },
          second: { value: this.targets[1].texture },
          firstLight: { value: 0 },
          secondLight: { value: 0 },
          blend: { value: 0 },
          aspect: { value: 1 },
          time: { value: 0 },
          rush: { value: 0 },
          glow: { value: new Color() },
        },
      }),
    );
    this.screen.frustumCulled = false;
  }

  /**
   * Follows the size of the window.
   *
   * @param width - In real pixels.
   * @param height - In real pixels.
   */
  resize(width: number, height: number): void {
    for (const target of this.targets) target.setSize(width, height);
    Object.assign(this.screen.material.uniforms, { aspect: { value: width / height } });
  }

  /**
   * Draws the picture.
   *
   * @param composition - What is on the stage.
   */
  draw({ first, second, ...values }: Composition): void {
    if (first) this.drawAct(first, this.targets[0]);
    if (second) this.drawAct(second, this.targets[1]);
    const { uniforms } = this.screen.material;
    for (const [name, value] of Object.entries(values)) {
      const uniform = uniforms[name];
      if (uniform) uniform.value = value;
    }
    if (second && uniforms.glow) uniforms.glow.value = second.glow;
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.screen, this.camera);
  }

  private drawAct({ scene, camera }: Act, target: WebGLRenderTarget): void {
    this.renderer.setRenderTarget(target);
    this.renderer.render(scene, camera);
  }
}
