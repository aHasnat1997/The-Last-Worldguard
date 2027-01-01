import { Mesh, PlaneGeometry, ShaderMaterial, Vector2, Vector4, type Texture } from "three";

import type { DrawingSheet } from "@/lib/scene-data";

const VERTEX = /* glsl */ `
uniform vec4 crop;
uniform vec4 box;
varying vec2 place;
void main() {
  place = crop.xy + uv * crop.zw;
  vec3 spot = vec3(box.xy + uv * box.zw, 0.0);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(spot, 1.0);
}`;

const FRAGMENT = /* glsl */ `
uniform sampler2D sheet;
uniform vec2 pixel;
uniform float flash;
uniform float cover;
uniform float shade;
varying vec2 place;

// The drawings are shown larger than they are. Reading 16 points instead of 4
// keeps the ink lines crisp, where the graphics card alone would blur them.
vec4 readSharply(vec2 spot) {
  vec2 cell = spot / pixel;
  vec2 middle = floor(cell - 0.5) + 0.5;
  vec2 part = cell - middle;
  vec2 w0 = part * (-0.5 + part * (1.0 - 0.5 * part));
  vec2 w1 = 1.0 + part * part * (-2.5 + 1.5 * part);
  vec2 w2 = part * (0.5 + part * (2.0 - 1.5 * part));
  vec2 w3 = part * part * (-0.5 + 0.5 * part);
  vec2 w12 = w1 + w2;
  vec2 p0 = (middle - 1.0) * pixel;
  vec2 p3 = (middle + 2.0) * pixel;
  vec2 p12 = (middle + w2 / w12) * pixel;
  return texture2D(sheet, vec2(p0.x, p0.y)) * w0.x * w0.y
    + texture2D(sheet, vec2(p12.x, p0.y)) * w12.x * w0.y
    + texture2D(sheet, vec2(p3.x, p0.y)) * w3.x * w0.y
    + texture2D(sheet, vec2(p0.x, p12.y)) * w0.x * w12.y
    + texture2D(sheet, vec2(p12.x, p12.y)) * w12.x * w12.y
    + texture2D(sheet, vec2(p3.x, p12.y)) * w3.x * w12.y
    + texture2D(sheet, vec2(p0.x, p3.y)) * w0.x * w3.y
    + texture2D(sheet, vec2(p12.x, p3.y)) * w12.x * w3.y
    + texture2D(sheet, vec2(p3.x, p3.y)) * w3.x * w3.y;
}

void main() {
  vec4 paint = texture2D(sheet, place);
  // Where the drawing is shown smaller than it is, the usual way is the better one.
  float size = length(fwidth(place) / pixel);
  if (size < 1.2) {
    vec4 soft = (texture2D(sheet, place + pixel * vec2(1.2, 0.0)) + texture2D(sheet, place - pixel * vec2(1.2, 0.0))
      + texture2D(sheet, place + pixel * vec2(0.0, 1.2)) + texture2D(sheet, place - pixel * vec2(0.0, 1.2))) * 0.25;
    vec4 crisp = readSharply(place);
    paint.a = clamp(crisp.a, 0.0, 1.0);
    paint.rgb = clamp(crisp.rgb + (crisp.rgb - soft.rgb) * 0.45, 0.0, paint.a);
  }
  if (paint.a < 0.01) discard;
  gl_FragColor = vec4(mix(paint.rgb, vec3(paint.a), flash) * (1.0 - shade), paint.a) * cover;
}`;

/** Shows one drawing of a sheet at a time, like the heroes in a fight. */
export class Drawing<Name extends string> extends Mesh<PlaneGeometry, ShaderMaterial> {
  private readonly crop = new Vector4();
  private readonly box = new Vector4();

  /**
   * Prepares an empty drawing.
   *
   * @param sheet - Where the drawings are.
   * @param unit - The size of a pixel of the sheet on the stage.
   */
  constructor(
    private readonly sheet: DrawingSheet<Name>,
    private readonly unit: number,
  ) {
    super(
      new PlaneGeometry(1, 1),
      new ShaderMaterial({
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        premultipliedAlpha: true,
        depthWrite: false,
        depthTest: false,
        side: 2,
        uniforms: { sheet: { value: null }, flash: { value: 0 }, cover: { value: 1 }, shade: { value: 0 } },
      }),
    );
    Object.assign(this.material.uniforms, {
      crop: { value: this.crop },
      box: { value: this.box },
      pixel: { value: new Vector2(1 / sheet.width, 1 / sheet.height) },
    });
    this.frustumCulled = false;
  }

  /**
   * Gives it the picture of the sheet.
   *
   * @param texture - The picture.
   */
  setSheet(texture: Texture): void {
    Object.assign(this.material.uniforms, { sheet: { value: texture } });
  }

  /**
   * Darkens it, for somebody who stands in the shadow.
   *
   * @param shade - 0 is as drawn, 1 is black.
   */
  setShade(shade: number): void {
    Object.assign(this.material.uniforms, { shade: { value: shade } });
  }

  /**
   * Shows a drawing.
   *
   * @param name - Its name.
   * @param flash - How white it is, for the moment of a hit.
   * @param cover - How solid it is.
   */
  show(name: Name, flash = 0, cover = 1): void {
    const { x, y, width, height, scale, left, top } = this.sheet.frames[name];
    const sheet = this.sheet;
    this.crop.set(x / sheet.width, 1 - (y + height) / sheet.height, width / sheet.width, height / sheet.height);
    const size = this.unit * scale;
    this.box.set(left * this.unit, -top * this.unit - height * size, width * size, height * size);
    Object.assign(this.material.uniforms, { flash: { value: flash }, cover: { value: cover } });
  }
}
