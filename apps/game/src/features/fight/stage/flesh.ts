import { TEXTURE_SCALE } from "@The-Last-Worldguard/characters";
import type * as Phaser from "phaser";

import { shapePoints } from "./bends";
import { createGrid, type HasInk } from "./grid";
import { getTurn } from "./matrix";
import type { PlacedArt } from "./puppet";
import type { Art } from "./rig-loader";
import { createSoft, type Air } from "./soft";

/** Size of the cells a picture is divided into. Small cells bend more smoothly. */
const CELL = { firm: 34, soft: 46 };
/** Fainter than this counts as empty. */
const MIN_ALPHA = 8;
const CHANNELS = 4;
/** Pairs neighboring triangles into squares, which draws fastest. */
const PAIR_NEIGHBORS = 1;

/** A picture of a hero that bends, folds and swings. */
export interface Flesh {
  /** The picture. */
  body: Phaser.GameObjects.Mesh2D;
  /** Its copy for the shadow. It always has the same shape. */
  dark: Phaser.GameObjects.Mesh2D;
  /** Gives it the shape of the moment. */
  update: (placed: PlacedArt, air: Air) => void;
  /** Lets loose parts hang still. */
  rest: () => void;
}

/**
 * Prepares the search for empty parts of a picture.
 *
 * @param canvas - The picture.
 * @returns Tells whether an area shows anything.
 */
function readInk(canvas: HTMLCanvasElement): HasInk {
  const { width, height } = canvas;
  const pixels = canvas.getContext("2d")?.getImageData(0, 0, width, height).data;
  return (left, top, right, bottom) => {
    if (!pixels) return true;
    for (let y = Math.floor(top * height); y < Math.min(height, bottom * height + 1); y += 1) {
      for (let x = Math.floor(left * width); x < Math.min(width, right * width + 1); x += 1) {
        if ((pixels[(y * width + x) * CHANNELS + 3] ?? 0) > MIN_ALPHA) return true;
      }
    }
    return false;
  };
}

/**
 * Turns a picture into something that can bend.
 *
 * @param scene - The scene.
 * @param key - A name for the picture that no other one has.
 * @param art - The picture.
 * @returns The bendable picture.
 */
export function createFlesh(scene: Phaser.Scene, key: string, art: Art): Flesh {
  const { canvas, left, top, soft: spec } = art;
  const frame = {
    left,
    top,
    width: canvas.width / TEXTURE_SCALE,
    height: canvas.height / TEXTURE_SCALE,
  };
  const grid = createGrid(frame, spec ? CELL.soft : CELL.firm, readInk(canvas));
  const { rest, columns, cells } = grid;
  const vertices: number[] = [];
  for (let index = 0; index < rest.length; index += 2) {
    const [x, y] = [rest[index] ?? 0, rest[index + 1] ?? 0];
    vertices.push(x, y, (x - left) / frame.width, 1 - (y - top) / frame.height);
  }
  const page = 0;
  const indices = cells.flatMap((cell) => {
    const below = cell + columns;
    return [cell, cell + 1, below, page, cell + 1, below, below + 1, page];
  });
  scene.textures.addCanvas(key, canvas);
  // Both copies share one list of points, so the shadow always matches.
  const createMesh = () => {
    const mesh = scene.add.mesh2d(0, 0, key, vertices, indices);
    mesh.vertices = vertices;
    return mesh.buildOrderedIndices(PAIR_NEIGHBORS, true);
  };
  const soft = spec && createSoft(grid, spec);
  const points = new Float64Array(rest.length);

  return {
    body: createMesh(),
    dark: createMesh(),
    rest: () => soft?.rest(),
    update: ({ shape, matrix }, air) => {
      shapePoints(rest, shape, matrix, points);
      soft?.update(points, getTurn(matrix), air);
      for (let index = 0; index < points.length; index += 2) {
        vertices[index * 2] = points[index] ?? 0;
        vertices[index * 2 + 1] = points[index + 1] ?? 0;
      }
    },
  };
}
