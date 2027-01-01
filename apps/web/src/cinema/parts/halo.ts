import { AdditiveBlending, Color, Mesh, PlaneGeometry, ShaderMaterial } from "three";

import { NOISE } from "../noise";

const VERTEX = /* glsl */ `
varying vec2 place;
void main() {
  place = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 color;
uniform float strength;
uniform float rays;
uniform float time;
varying vec2 place;
${NOISE}
void main() {
  float far = length(place);
  // A direction and not an angle: an angle jumps on the left side, which shows as a hard line.
  // The offsets are no whole numbers, or rounding would draw a thin line to the right.
  vec2 way = place / max(far, 0.0001);
  float soft = pow(max(1.0 - far, 0.0), 2.2);
  float light = soft;
  // Noise is expensive, so lights without beams do not calculate any.
  if (rays > 0.0 && soft > 0.0) {
    float beam = cloud(way * 5.0 + vec2(20.4, time * 0.25)) * cloud(way * 11.0 + vec2(50.4, time * 0.4));
    light *= 1.0 + rays * beam * 3.5;
  }
  gl_FragColor = vec4(color * light * strength, 1.0);
}`;

/** As bright as the darkest powers look. Lights of pale heroes are turned down to it, or they would only be white. */
const FAIR_LIGHT = 0.5;

/** Light in the air, such as behind a hero or where a hit lands. */
export class Halo extends Mesh<PlaneGeometry, ShaderMaterial> {
  private readonly fairness: number;

  /**
   * Prepares the light.
   *
   * @param color - Its color.
   * @param size - Its width.
   * @param rays - How clearly beams can be seen in it, from 0 to 1.
   * @param isInFront - Shines on everything that was drawn before, also where the floor would cut it off.
   */
  constructor(color: string, size: number, rays = 0, isInFront = false) {
    super(
      new PlaneGeometry(size, size),
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        depthTest: !isInFront,
        blending: AdditiveBlending,
        uniforms: {
          color: { value: new Color(color) },
          strength: { value: 1 },
          rays: { value: rays },
          time: { value: 0 },
        },
      }),
    );
    const { r, g, b } = new Color(color);
    this.fairness = Math.min(FAIR_LIGHT / (r * 0.3 + g * 0.59 + b * 0.11), 1);
  }

  /**
   * Sets how bright it is.
   *
   * @param strength - 0 is nothing.
   * @param time - Seconds, for the beams.
   */
  setStrength(strength: number, time = 0): void {
    this.visible = strength > 0;
    Object.assign(this.material.uniforms, { strength: { value: strength * this.fairness }, time: { value: time } });
  }
}
