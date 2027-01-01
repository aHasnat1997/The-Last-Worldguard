import type { DrawnHero } from "@The-Last-Worldguard/characters";

import { FRAGMENT_SHADER, MARGIN, VERTEX_SHADER } from "./figure-shader";
import { NO_POWER, powerAt } from "./power-up";

/** The corners of the triangle that covers the canvas. */
const CORNERS = 3;
/** Sharper than this costs time and shows nothing new. */
const MAX_PIXEL_RATIO = 2;
/** The longest step of the clock, in seconds. After a pause the figure goes on where it was. */
const MAX_STEP = 0.1;
const MILLISECONDS = 1000;

/** How to show a figure. */
export interface FigureOptions {
  /** Whether the hero bursts with power before they stand and breathe. */
  hasAction: boolean;
  /** Told true when the figure starts to move, and false when it cannot be drawn. */
  onChange: (isMoving: boolean) => void;
}

const loadPicture = async (url: string) => {
  const picture = new Image();
  picture.src = url;
  await picture.decode();
  return picture;
};

const createProgram = (gl: WebGL2RenderingContext) => {
  const program = gl.createProgram();
  const sources = [
    [gl.VERTEX_SHADER, VERTEX_SHADER],
    [gl.FRAGMENT_SHADER, FRAGMENT_SHADER],
  ] as const;
  for (const [type, source] of sources) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
};

const addTexture = (gl: WebGL2RenderingContext, unit: number, picture: HTMLImageElement) => {
  gl.activeTexture(gl.TEXTURE0 + unit);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
};

/**
 * Lets the figure of a hero act and breathe. It draws the one picture bent a
 * little differently in every frame, without Phaser, because the main page must
 * open fast.
 *
 * @param canvas - A new canvas. It must be {@link MARGIN} larger than the picture on every side.
 * @param hero - The pictures and the chest of the hero.
 * @param options - See {@link FigureOptions}.
 * @returns Stops the movement and frees the memory of the graphics card.
 */
export function animateFigure(
  canvas: HTMLCanvasElement,
  { pictures, chest }: Pick<DrawnHero, "pictures" | "chest">,
  { hasAction, onChange }: FigureOptions,
): () => void {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false });
  const program = gl && createProgram(gl);
  if (!gl || !program) {
    onChange(false);
    return () => undefined;
  }

  let request = 0;
  let isStopped = false;
  let seconds = 0;
  let last = 0;
  let largest = Infinity;

  const draw = () => {
    const ratio = Math.min(window.devicePixelRatio, MAX_PIXEL_RATIO, largest / canvas.clientHeight);
    const width = Math.round(canvas.clientWidth * ratio);
    const height = Math.round(canvas.clientHeight * ratio);
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    gl.viewport(0, 0, width, height);
    gl.uniform1f(gl.getUniformLocation(program, "time"), seconds);
    for (const [name, value] of Object.entries<number>({ ...(hasAction ? powerAt(seconds) : NO_POWER) })) {
      gl.uniform1f(gl.getUniformLocation(program, name), value);
    }
    gl.drawArrays(gl.TRIANGLES, 0, CORNERS);
  };

  const tick = (now: number) => {
    seconds += Math.min((now - last) / MILLISECONDS, MAX_STEP);
    last = now;
    draw();
    request = requestAnimationFrame(tick);
  };

  const stop = () => {
    isStopped = true;
    cancelAnimationFrame(request);
  };

  const prepare = async () => {
    const [figure, life] = await Promise.all([loadPicture(pictures.figure), loadPicture(pictures.life)]);
    if (isStopped) return;
    gl.useProgram(program);
    [figure, life].forEach((picture, unit) => addTexture(gl, unit, picture));
    gl.uniform1i(gl.getUniformLocation(program, "figure"), 0);
    gl.uniform1i(gl.getUniformLocation(program, "life"), 1);
    gl.uniform2f(gl.getUniformLocation(program, "chest"), chest.x, chest.y);
    largest = figure.naturalHeight * (1 + 2 * MARGIN);
    draw();
    onChange(true);
    last = performance.now();
    request = requestAnimationFrame(tick);
  };

  canvas.addEventListener("webglcontextlost", () => {
    if (isStopped) return;
    stop();
    onChange(false);
  });
  // Without its pictures the canvas stays empty, and the still figure stays in its place.
  prepare().catch(() => onChange(false));

  return () => {
    stop();
    gl.getExtension("WEBGL_lose_context")?.loseContext();
  };
}
