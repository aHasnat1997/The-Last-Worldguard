/**
 * Loads a picture.
 *
 * @param source - Its address.
 * @returns The picture, ready to be drawn.
 */
export async function loadImage(source: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}
