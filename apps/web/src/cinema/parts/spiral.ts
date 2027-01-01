import { AdditiveBlending, Color, Mesh, PlaneGeometry, ShaderMaterial } from "three";

import { NOISE } from "../noise";

const SIZE = 3.6;

const VERTEX = /* glsl */ `
varying vec2 spot;
void main() {
  spot = position.xy;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform vec3 warm;
uniform vec3 cold;
uniform float flatness;
uniform float strength;
uniform float time;
varying vec2 spot;
${NOISE}
vec2 turned(vec2 place, float turn) {
  float c = cos(turn);
  float s = sin(turn);
  return vec2(place.x * c - place.y * s, place.x * s + place.y * c);
}
void main() {
  // Seen from the side, so the round disc is pressed flat.
  vec2 disc = turned(vec2(spot.x, spot.y / flatness), time * 0.035);
  float far = length(disc);
  if (far > 1.75) discard;
  // Two arms that wind around the middle.
  vec2 wound = normalize(turned(disc, -log(max(far, 0.01)) * 2.6));
  float arms = 0.5 + 0.5 * (wound.x * wound.x - wound.y * wound.y);
  float dust = clouds(disc * 4.0 + 3.3) * 0.72 + cloud(disc * 24.0 + 7.7) * 0.28;
  float reach = exp(-far * 1.5) * (1.0 - smoothstep(1.1, 1.75, far));
  float haze = reach * (0.18 + 1.5 * arms * arms) * smoothstep(0.22, 0.75, dust);

  // Small suns in the arms.
  vec2 cell = disc * 46.0;
  float chance = scatter(floor(cell) + 0.5);
  float star = step(0.9, chance) * (1.0 - smoothstep(0.05, 0.3, length(fract(cell) - 0.5)));
  star *= (0.25 + arms) * (0.6 + 0.4 * sin(time * 1.4 + chance * 300.0)) * (1.0 - smoothstep(0.7, 1.7, far));

  vec3 color = mix(warm, cold, smoothstep(0.25, 1.15, far)) * haze * 1.9 + mix(warm, vec3(1.0), 0.6) * star * 0.55;
  gl_FragColor = vec4(color * strength, 1.0);
}`;

/** A galaxy seen from the side: two arms of dust and small suns that turn around the middle. */
export class Spiral extends Mesh<PlaneGeometry, ShaderMaterial> {
  /**
   * Prepares the galaxy. Its arms reach about 1.5 units to each side.
   *
   * @param warm - The color in the middle.
   * @param cold - The color at the ends of the arms.
   */
  constructor(warm: string, cold: string) {
    super(
      new PlaneGeometry(SIZE, SIZE),
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        depthWrite: false,
        blending: AdditiveBlending,
        uniforms: {
          warm: { value: new Color(warm) },
          cold: { value: new Color(cold) },
          flatness: { value: 1 },
          strength: { value: 0 },
          time: { value: 0 },
        },
      }),
    );
  }

  /**
   * Turns the galaxy.
   *
   * @param state - The moment.
   * @param state.time - Seconds.
   * @param state.strength - How bright it is. 0 is nothing.
   * @param state.flatness - 1 is seen from above, and near 0 from the side.
   */
  setState({ time, strength, flatness }: { time: number; strength: number; flatness: number }): void {
    this.visible = strength > 0;
    Object.assign(this.material.uniforms, { time: { value: time }, strength: { value: strength }, flatness: { value: flatness } });
  }
}
