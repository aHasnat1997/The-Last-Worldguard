/**
 * Minimal, engine-free spritesheet player for HTML5 Canvas.
 * Works with metadata/animations.json and metadata/vfx.json.
 */

/**
 * Source rectangle of one frame inside its sheet.
 * @param {object} meta  Entry from animations.json or vfx.json
 * @param {number} frame Zero-based frame index
 * @returns {{sx:number, sy:number}}
 */
export function frameRect(meta, frame) {
  return {
    sx: (frame % meta.columns) * meta.frameWidth,
    sy: Math.floor(frame / meta.columns) * meta.frameHeight,
  };
}

/**
 * Load every sheet described by a metadata object.
 * @param {Record<string, object>} metadata
 * @param {string} baseUrl Folder the "file" paths are relative to, ending in "/"
 * @returns {Promise<Record<string, HTMLImageElement>>}
 */
export async function loadSheets(metadata, baseUrl = '') {
  const pairs = await Promise.all(
    Object.entries(metadata).map(async ([name, meta]) => {
      const image = new Image();
      image.src = meta.src ?? baseUrl + meta.file;
      await image.decode();
      return [name, image];
    }),
  );
  return Object.fromEntries(pairs);
}

/** Plays one animation at a time and reports events as their frame is entered. */
export class Animator {
  /**
   * @param {Record<string, object>} metadata
   * @param {Record<string, HTMLImageElement>} sheets
   */
  constructor(metadata, sheets) {
    this.metadata = metadata;
    this.sheets = sheets;
    this.freezeTime = 0;
    /** @type {(event: {type:string, frame:number}, animation:string) => void} */
    this.onEvent = () => {};
    /** @type {(animation: string) => void} */
    this.onEnd = () => {};
  }

  /**
   * Start an animation. Re-requesting the current one does nothing unless restart is true.
   * @param {string} name
   * @param {{restart?: boolean}} [options]
   */
  play(name, { restart = false } = {}) {
    if (!this.metadata[name]) throw new Error(`Unknown animation "${name}"`);
    if (this.name === name && !restart && !this.finished) return;
    this.name = name;
    this.frame = 0;
    this.time = 0;
    this.finished = false;
    this.#fire();
  }

  /** Hold the current frame (hit-stop). @param {number} seconds */
  freeze(seconds) {
    this.freezeTime = Math.max(this.freezeTime, seconds);
  }

  /** Advance by delta time. Frames are never skipped silently, so events are never lost. @param {number} dt seconds */
  update(dt) {
    const held = Math.min(this.freezeTime, dt);
    this.freezeTime -= held;
    this.time += dt - held;

    while (!this.finished && this.freezeTime <= 0) {
      const meta = this.metadata[this.name];
      const step = 1 / meta.fps;
      if (this.time < step) return;
      this.time -= step;
      if (this.frame + 1 < meta.frameCount) this.frame += 1;
      else if (meta.loop) this.frame = 0;
      else {
        this.finished = true;
        this.onEnd(this.name);
        return;
      }
      this.#fire();
    }
  }

  /**
   * Draw the current frame with its origin (ground point) at x, y.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} x
   * @param {number} y
   * @param {{facing?: 1|-1, scale?: number}} [options]
   */
  draw(ctx, x, y, { facing = 1, scale = 1 } = {}) {
    const meta = this.metadata[this.name];
    const { sx, sy } = frameRect(meta, this.frame);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale); // mirrors around the origin, not the cell centre
    ctx.drawImage(
      this.sheets[this.name],
      sx, sy, meta.frameWidth, meta.frameHeight,
      -meta.originX, -meta.originY, meta.frameWidth, meta.frameHeight,
    );
    ctx.restore();
  }

  #fire() {
    const { name, frame } = this;
    for (const event of this.metadata[name].events ?? []) {
      if (event.frame === frame && this.name === name) this.onEvent(event, name);
    }
  }
}
