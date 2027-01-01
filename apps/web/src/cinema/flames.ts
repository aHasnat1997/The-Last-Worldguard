import { NOISE } from "./noise";

const VERTEX = /* glsl */ `
attribute vec2 corner;
void main() {
  gl_Position = vec4(corner, 0.0, 1.0);
}`;

const FRAGMENT = /* glsl */ `
precision highp float;
uniform vec2 size;
uniform float front;
uniform float time;
${NOISE}
void main() {
  // Everything is measured in heights of the picture, so flames are as large on a phone as on a wide screen.
  vec2 place = gl_FragCoord.xy / size.y;
  float ahead = place.x - front;
  float low = 1.0 - place.y;

  // Tongues of fire: noise that rises, stretched upwards.
  float sway = (clouds(vec2(place.x * 2.0, place.y * 2.0 - time * 1.6)) - 0.5) * 0.35;
  vec2 rising = vec2((place.x + sway) * 6.5, place.y * 2.0 - time * 3.2);
  float tongues = clouds(rising) * 0.7 + clouds(rising * 2.6 + 7.0) * 0.3;

  // Hottest at the front, with a long tail of dying fire behind it. It burns on the lower edge of the bar.
  float heat = ahead > 0.0 ? 1.0 - smoothstep(0.0, 0.4, ahead) : 1.0 - pow(min(-ahead / 2.6, 1.0), 0.55);
  float edge = low - 0.5 - (tongues - 0.5) * 0.5;
  heat *= (1.0 - smoothstep(0.0, 0.3, edge)) * (0.6 + 0.4 * smoothstep(-0.6, 0.0, edge));
  float fire = smoothstep(0.0, 1.05, heat * 1.25 + (tongues - 0.5) * 2.4 - 0.3) * smoothstep(0.0, 0.12, heat);

  // Sparks fly up out of it.
  vec2 cell = vec2(place.x * 16.0, place.y * 16.0 - time * 9.0);
  vec2 spot = fract(cell) - 0.5;
  float spark = step(0.93, scatter(floor(cell))) * (1.0 - smoothstep(0.03, 0.16, length(spot)));
  spark *= (1.0 - smoothstep(0.0, 1.9, abs(ahead + 0.5))) * (1.0 - smoothstep(0.6, 1.0, low));

  vec3 color = vec3(1.0, 0.24, 0.03) * fire * 1.1
    + vec3(0.5, 0.48, 0.08) * smoothstep(0.35, 0.9, fire)
    + vec3(0.2, 0.25, 0.4) * smoothstep(0.8, 1.0, fire)
    + vec3(1.0, 0.55, 0.15) * spark;
  // Half see-through, so the fire shines on what is behind it and still hides the edge of the bar.
  gl_FragColor = vec4(min(color, 1.0), clamp(fire * 0.8, 0.0, 1.0));
}`;

/** How far outside the window the fire starts and ends, in heights of the picture. */
const BEFORE = 0.45;
const BEHIND = 2.6;
/** One triangle that covers the whole picture. */
const CORNERS = [-1, -1, 3, -1, -1, 3];
const CORNER_SIZE = 2;

/**
 * Real flames along the top of the window. They have their own small canvas,
 * because the stage is behind the page and could not burn in front of it.
 */
export class Flames {
  /** Where the fire is drawn. It is only on the page while something burns. */
  readonly canvas = document.createElement("canvas");
  private gl: WebGL2RenderingContext | null = null;
  private program: WebGLProgram | null = null;

  /** Makes the canvas. The graphics card has no work with it before the first fire. */
  constructor() {
    this.canvas.className = "flames";
    this.canvas.setAttribute("aria-hidden", "true");
  }

  /**
   * Draws the fire.
   *
   * @param way - How far it has come, from 0 on the left to 1 on the right. At both ends nothing of it is left.
   * @param time - Seconds, for the flickering.
   * @returns Where the front of the fire is, in pixels from the left.
   */
  draw(way: number, time: number): number {
    const { clientWidth: width, clientHeight: height } = this.canvas;
    const front = way * (width + (BEFORE + BEHIND) * height) - BEFORE * height;
    if (!this.program) this.prepare();
    const { gl, program } = this;
    if (!gl || !program || height === 0) return front;
    if (this.canvas.width !== width || this.canvas.height !== height) {
      Object.assign(this.canvas, { width, height });
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(gl.getUniformLocation(program, "size"), width, height);
    gl.uniform1f(gl.getUniformLocation(program, "front"), front / height);
    gl.uniform1f(gl.getUniformLocation(program, "time"), time % 100);
    gl.drawArrays(gl.TRIANGLES, 0, CORNERS.length / CORNER_SIZE);
    return front;
  }

  private prepare(): void {
    const gl = this.canvas.getContext("webgl2");
    if (!gl) return;
    const program = gl.createProgram();
    for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
      const shader = gl.createShader(type);
      if (!shader) return;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(CORNERS), gl.STATIC_DRAW);
    const corner = gl.getAttribLocation(program, "corner");
    gl.enableVertexAttribArray(corner);
    gl.vertexAttribPointer(corner, CORNER_SIZE, gl.FLOAT, false, 0, 0);
    this.gl = gl;
    this.program = program;
  }
}
