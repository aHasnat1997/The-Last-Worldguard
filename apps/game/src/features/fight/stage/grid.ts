/** Where a picture sits in its joint, in units of the hero. */
export interface Frame {
  /** The left edge. */
  left: number;
  /** The top edge. */
  top: number;
  /** Size across. */
  width: number;
  /** Size down. */
  height: number;
}

/** A picture divided into cells, so it can bend like cloth or skin. */
export interface Grid {
  /** Points in each row. */
  columns: number;
  /** Points in each column. */
  rows: number;
  /** Where every point rests in its joint: x, y, x, y, … */
  rest: Float64Array;
  /** The top left point of every cell that shows something. */
  cells: number[];
}

/** Finds whether a part of the picture shows anything. All values are shares from 0 to 1. */
export type HasInk = (left: number, top: number, right: number, bottom: number) => boolean;

/**
 * Divides a picture into cells.
 *
 * @param frame - Where the picture sits.
 * @param size - The largest size of a cell.
 * @param hasInk - Tells which cells are empty, so they are not drawn.
 * @returns The grid.
 */
export function createGrid(frame: Frame, size: number, hasInk: HasInk): Grid {
  const across = Math.ceil(frame.width / size);
  const down = Math.ceil(frame.height / size);
  const columns = across + 1;
  const rows = down + 1;
  const rest = new Float64Array(columns * rows * 2);
  const cells: number[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const point = row * columns + column;
      rest[point * 2] = frame.left + (frame.width * column) / across;
      rest[point * 2 + 1] = frame.top + (frame.height * row) / down;
      const isCell = row < down && column < across;
      if (!isCell) continue;
      if (hasInk(column / across, row / down, (column + 1) / across, (row + 1) / down)) {
        cells.push(point);
      }
    }
  }
  return { columns, rows, rest, cells };
}
