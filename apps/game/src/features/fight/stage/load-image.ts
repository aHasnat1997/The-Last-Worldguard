import { download, type Watch } from "@/lib/download";

/**
 * Loads a picture, and tries again by itself when the connection fails.
 *
 * @param source - Its address.
 * @param watch - Called whenever a part has arrived.
 * @returns The picture, ready to be drawn.
 */
export async function loadImage(source: string, watch?: Watch): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(await download(source, watch));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(url);
  }
}
