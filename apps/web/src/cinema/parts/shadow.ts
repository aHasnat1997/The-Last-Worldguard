import { Mesh, PlaneGeometry, ShaderMaterial } from "three";

const WIDTH = 0.62;
const HEIGHT = 0.1;
const DARKNESS = 0.62;

/** The soft shadow under somebody's feet. Without it, a drawing seems to float above the ground. */
export class Shadow extends Mesh<PlaneGeometry, ShaderMaterial> {
  /** Makes it for somebody of the height 1. */
  constructor() {
    super(
      new PlaneGeometry(WIDTH, HEIGHT),
      new ShaderMaterial({
        vertexShader: /* glsl */ `
varying vec2 place;
void main() {
  place = uv * 2.0 - 1.0;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`,
        fragmentShader: /* glsl */ `
varying vec2 place;
void main() {
  gl_FragColor = vec4(0.0, 0.0, 0.0, ${String(DARKNESS)} * (1.0 - smoothstep(0.15, 1.0, length(place))));
}`,
        transparent: true,
        depthTest: false,
        depthWrite: false,
      }),
    );
  }
}
