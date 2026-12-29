/** The namespace every SVG element needs. */
export const SVG_NAMESPACE = "http://www.w3.org/2000/svg";

/** The part of a drawing to turn into a picture. */
export interface Frame {
  /** The left edge. */
  left: number;
  /** The top edge. */
  top: number;
  /** The width. */
  width: number;
  /** The height. */
  height: number;
}

/**
 * Turns SVG shapes into a picture the graphics card can use.
 *
 * @param markup - The shapes, without the surrounding `<svg>`.
 * @param frame - The part to draw.
 * @param scale - Pixels per unit of the drawing.
 * @returns The picture.
 */
export async function rasterize(
  markup: string,
  { left, top, width, height }: Frame,
  scale: number,
): Promise<HTMLCanvasElement> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const viewBox = [left, top, canvas.width / scale, canvas.height / scale].join(" ");
  const svg = `<svg xmlns="${SVG_NAMESPACE}" viewBox="${viewBox}" width="${canvas.width}" height="${canvas.height}">${markup}</svg>`;
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
  try {
    const image = new Image(canvas.width, canvas.height);
    image.src = url;
    await image.decode();
    canvas.getContext("2d")?.drawImage(image, 0, 0);
  } finally {
    URL.revokeObjectURL(url);
  }
  return canvas;
}
