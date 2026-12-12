import assert from 'node:assert/strict';
import test from 'node:test';
import { LIFE_COLS, createTrigramBoard, stepLife } from '../../services/conwayLifeScene.ts';

const count = (board: Uint8Array) => board.reduce((sum, cell) => sum + cell, 0);

test('the seed is eight trigrams: 12 yang lines of 9 cells, 12 yin lines of 6', () => {
  assert.equal(count(createTrigramBoard()), 12 * 9 + 12 * 6);
});

test('a blinker turns and turns back', () => {
  const at = (x: number, y: number) => y * LIFE_COLS + x;
  const board = new Uint8Array(createTrigramBoard().length);
  [9, 10, 11].forEach((x) => { board[at(x, 10)] = 1; });
  const turned = stepLife(board);
  assert.deepEqual([9, 10, 11].map((y) => turned[at(10, y)]), [1, 1, 1]);
  assert.equal(count(turned), 3);
  assert.deepEqual(stepLife(turned), board);
});

test('the board is still busy at the last generation the card shows', () => {
  let board = createTrigramBoard();
  for (let generation = 0; generation < 239; generation += 1) board = stepLife(board);
  const next = stepLife(board);
  const changed = next.reduce((sum, cell, i) => sum + (cell !== board[i] ? 1 : 0), 0);
  assert.ok(changed > 60, `only ${changed} cells changed`);
});
