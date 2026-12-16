import assert from 'node:assert/strict';
import test from 'node:test';
import { growElementaryRule, triangleCols } from '../../services/elementaryRules.ts';

const ROWS = 107;
const COLS = triangleCols(ROWS);
const rowCount = (cells: Uint8Array, y: number) => cells.subarray(y * COLS, (y + 1) * COLS).reduce((sum, cell) => sum + cell, 0);

test('Rule 30 starts with its known centre column', () => {
  const cells = growElementaryRule(30, COLS, ROWS);
  const centre = Array.from({ length: 16 }, (_, y) => cells[y * COLS + (COLS >> 1)]);
  assert.deepEqual(centre, [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 1]);
});

test('Rule 90 keeps growing to the last row instead of cancelling itself out', () => {
  const cells = growElementaryRule(90, COLS, ROWS);
  for (let y = 0; y < ROWS; y += 1) {
    // row y of the Sierpinski triangle has 2^(ones in y) cells
    const ones = y.toString(2).split('1').length - 1;
    assert.equal(rowCount(cells, y), 2 ** ones, `row ${y}`);
  }
});

test('Rule 184 moves cars without losing any', () => {
  const cells = growElementaryRule(184, COLS, ROWS, 'random');
  const cars = rowCount(cells, 0);
  assert.ok(cars > COLS * 0.35 && cars < COLS * 0.65, `${cars} cars`);
  for (let y = 1; y < ROWS; y += 1) assert.equal(rowCount(cells, y), cars);
});
