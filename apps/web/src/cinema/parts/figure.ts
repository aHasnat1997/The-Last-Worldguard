import { Color, Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector3 } from "three";

import type { HeroArt } from "@/lib/scene-data";

import type { ActTools } from "../act";
import { NOISE } from "../noise";

const PICTURE_SHAPE = 1035 / 1200;
/** The feet are a little above the lower edge of the pictures. */
const FEET = 0.02;

const VERTEX = /* glsl */ `
varying vec2 place;
void main() {
  place = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D figure;
uniform vec2 lamp;
uniform vec3 glow;
uniform float shade;
uniform float appear;
uniform float power;
varying vec2 place;
${NOISE}

void main() {
  // Exactly as painted. Nothing may bend or sway here: a painting that moves like water looks wrong.
  vec4 paint = texture2D(figure, place);
  if (paint.a < 0.01) discard;
  vec3 color = paint.rgb * mix(1.0 + power * 0.3, 0.045, shade);
  // Light from behind catches the outline: a point is lit when there is nothing between it and the lamp.
  vec2 towards = normalize(lamp) * 0.01;
  float outline = paint.a * (1.0 - texture2D(figure, clamp(place + towards, 0.0, 1.0)).a);
  color += glow * outline * mix(0.25, 1.5, shade);

  // Burns into view from the feet to the head.
  float front = appear * 1.5 - place.y - clouds(vec2(place.x, 1.0 - place.y) * vec2(9.0, 7.0)) * 0.42;
  float cover = smoothstep(0.0, 0.02, front);
  float fire = cover * (1.0 - smoothstep(0.0, 0.09, front));
  gl_FragColor = vec4((color + glow * fire * 2.2 * paint.a) * cover, paint.a * cover);
}`;

/** A painted hero. They stand still, and only the light on them changes. */
export class Figure extends Mesh<PlaneGeometry, ShaderMaterial> {
  /** Done when the pictures are there. */
  readonly ready: Promise<void>;

  /**
   * Sets up the figure. It cannot be seen before its pictures have arrived.
   *
   * @param hero - The hero's pictures.
   * @param tools - Loads them.
   * @param options - How they stand.
   * @param options.height - Their height, in units of the stage.
   * @param options.isSmall - Takes the small picture, for figures in the back.
   */
  constructor(
    hero: HeroArt,
    tools: ActTools,
    options: { height: number; isSmall?: boolean },
  ) {
    const geometry = new PlaneGeometry(PICTURE_SHAPE, 1);
    // Stands on its feet, so moving it never lifts it off the ground.
    geometry.translate(0, 0.5 - FEET, 0);
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      premultipliedAlpha: true,
      depthWrite: false,
      uniforms: {
        figure: { value: null },
        lamp: { value: new Vector2(0.6, 0.5) },
        glow: { value: new Color(hero.glow) },
        shade: { value: 0 },
        appear: { value: 1 },
        power: { value: 0 },
      },
    });
    super(geometry, material);
    this.scale.setScalar(options.height);
    const isSmall = tools.isSmall || (options.isSmall ?? false);
    this.ready = this.load(hero, tools, isSmall);
  }

  /**
   * Sets how the hero looks at a moment.
   *
   * @param look - What changes. What is left out stays as it is.
   * @param look.shade - 1 leaves only a dark shape with a shining edge.
   * @param look.appear - 0 is not there yet, 1 is there from head to feet.
   * @param look.power - How strongly the magic shines.
   */
  setLook(look: { shade?: number; appear?: number; power?: number }): void {
    for (const [name, value] of Object.entries(look)) {
      const uniform = this.material.uniforms[name];
      if (uniform) uniform.value = value;
    }
    this.visible = this.material.uniforms.appear?.value !== 0;
  }

  /**
   * Moves the lamp behind the hero that lights their outline.
   *
   * @param x - To the right.
   * @param y - Up.
   */
  setLamp(x: number, y: number): void {
    (this.material.uniforms.lamp?.value as Vector2).set(x, y);
  }

  /**
   * Finds a point of the painting on the stage.
   *
   * @param point - The point, as shares from the upper left corner.
   * @param point.x - From the left.
   * @param point.y - From above.
   * @returns The place on the stage.
   */
  locate(point: { x: number; y: number }): Vector3 {
    this.updateMatrixWorld();
    return this.localToWorld(new Vector3((point.x - 0.5) * PICTURE_SHAPE, 1 - point.y - FEET, 0));
  }

  private async load(hero: HeroArt, { textures }: ActTools, isSmall: boolean): Promise<void> {
    const figure = await textures.load(isSmall ? hero.small : hero.figure);
    Object.assign(this.material.uniforms, { figure: { value: figure } });
  }
}
