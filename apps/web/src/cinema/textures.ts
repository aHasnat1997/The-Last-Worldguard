import { LinearMipmapLinearFilter, MirroredRepeatWrapping, Texture, type WebGLRenderer } from "three";

/** Textures of one scene. They are given back together. */
export interface TextureBundle {
  /**
   * Loads a picture.
   *
   * @param address - Its address.
   * @returns The texture, ready to be drawn.
   */
  load: (address: string) => Promise<Texture>;
  /** Gives all textures back. Those that no other scene uses leave the memory of the graphics card. */
  dispose: () => void;
}

/** A loaded picture and how many scenes use it. */
interface ShelfEntry {
  /** The texture, or what it will be. */
  texture: Promise<Texture>;
  /** How many scenes use it. */
  users: number;
}

const SHARPNESS = 4;

/** Keeps each picture once, however many scenes show it. */
export class TextureShelf {
  private readonly entries = new Map<string, ShelfEntry>();

  /**
   * Starts with an empty shelf.
   *
   * @param renderer - Draws the stage. Pictures are handed to it early, so that the first frame with them is not late.
   */
  constructor(private readonly renderer: WebGLRenderer) {}

  /**
   * Opens a bundle for a scene.
   *
   * @returns The bundle.
   */
  open(): TextureBundle {
    const taken: string[] = [];
    return {
      load: (address) => {
        taken.push(address);
        return this.take(address);
      },
      dispose: () => {
        for (const address of taken.splice(0)) this.giveBack(address);
      },
    };
  }

  private take(address: string): Promise<Texture> {
    const known = this.entries.get(address);
    if (known) {
      known.users += 1;
      return known.texture;
    }
    const texture = this.read(address);
    this.entries.set(address, { texture, users: 1 });
    return texture;
  }

  private giveBack(address: string): void {
    const entry = this.entries.get(address);
    if (!entry) return;
    entry.users -= 1;
    if (entry.users > 0) return;
    this.entries.delete(address);
    // A picture that never arrived has nothing to clean up.
    entry.texture.then((texture) => texture.dispose(), () => undefined);
  }

  private async read(address: string): Promise<Texture> {
    const image = new Image();
    image.decoding = "async";
    image.src = address;
    await image.decode();
    const texture = new Texture(image);
    // Edges of cut out figures stay clean only when the colors are multiplied by their alpha.
    texture.premultiplyAlpha = true;
    texture.minFilter = LinearMipmapLinearFilter;
    texture.anisotropy = SHARPNESS;
    texture.wrapS = MirroredRepeatWrapping;
    texture.wrapT = MirroredRepeatWrapping;
    texture.needsUpdate = true;
    this.renderer.initTexture(texture);
    return texture;
  }
}
