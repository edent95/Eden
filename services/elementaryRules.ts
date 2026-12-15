/**
 * One-dimensional (elementary) cellular automata: rows of cells, each decided by the three
 * cells above it. Shared by the Cellular Automata Lab page and its tests.
 */

export type ElementaryStart = 'single' | 'random';

/** Fixed, so the same rule always draws the same picture. */
const RANDOM_SEED = 20261216;

const randomRow = (cols: number): Uint8Array => {
  let state = RANDOM_SEED;
  return Uint8Array.from({ length: cols }, () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state >>> 31;
  });
};

/**
 * All rows, top to bottom. The row is a ring (its two ends touch), which the random start needs:
 * cars leaving on the right come back on the left. A single cell spreads one column per row, so
 * use `triangleCols(rows)` columns or more and it never reaches its own other side.
 */
export const growElementaryRule = (rule: number, cols: number, rows: number, start: ElementaryStart = 'single'): Uint8Array => {
  const cells = new Uint8Array(cols * rows);
  if (start === 'random') cells.set(randomRow(cols));
  else cells[cols >> 1] = 1;
  for (let i = cols; i < cells.length; i += 1) {
    const x = i % cols;
    const above = i - cols;
    const left = cells[x === 0 ? above + cols - 1 : above - 1];
    const right = cells[x === cols - 1 ? above - cols + 1 : above + 1];
    cells[i] = (rule >> ((left << 2) | (cells[above] << 1) | right)) & 1;
  }
  return cells;
};

/** Width a single black cell can fill in `rows` rows. */
export const triangleCols = (rows: number) => rows * 2 - 1;
