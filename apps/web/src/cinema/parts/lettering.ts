import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry } from "three";

const TEXT_SIZE = 260;
const PADDING = 30;
const SLANT = -0.14;
const FONT = `400 ${TEXT_SIZE}px "Bowlby One"`;

/**
 * Paints a name into a canvas, leaning like the names in the game.
 *
 * @param text - The name.
 * @param color - Its color.
 * @returns The canvas.
 */
function paintText(text: string, color: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const pen = canvas.getContext("2d");
  if (!pen) return canvas;
  pen.font = FONT;
  const width = pen.measureText(text).width + TEXT_SIZE * -SLANT + PADDING * 2;
  canvas.width = Math.ceil(width);
  canvas.height = TEXT_SIZE + PADDING;
  // A new size makes the canvas forget everything.
  pen.font = FONT;
  pen.fillStyle = color;
  pen.transform(1, 0, SLANT, 1, TEXT_SIZE * -SLANT, 0);
  pen.fillText(text, PADDING, TEXT_SIZE * 0.92);
  return canvas;
}

/** A huge name that stands between a hero and the place behind them. */
export class Lettering extends Mesh<PlaneGeometry, MeshBasicMaterial> {
  /** Done when the font is there and the name is painted. */
  readonly ready: Promise<void>;

  /**
   * Paints the name as soon as the font is there.
   *
   * @param text - The name.
   * @param color - Its color.
   * @param width - How wide it is on the stage.
   * @param maxHeight - Short names are not higher than this.
   */
  constructor(text: string, color: string, width: number, maxHeight: number) {
    super(
      new PlaneGeometry(1, 1),
      new MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, toneMapped: false }),
    );
    this.renderOrder = -1;
    this.ready = document.fonts.load(FONT, text).then(() => {
      const canvas = paintText(text.toUpperCase(), color);
      this.material.map = new CanvasTexture(canvas);
      this.material.needsUpdate = true;
      const height = Math.min((width * canvas.height) / canvas.width, maxHeight);
      this.scale.set((height * canvas.width) / canvas.height, height, 1);
    });
    this.material.addEventListener("dispose", () => this.material.map?.dispose());
  }
}
