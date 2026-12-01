import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as api from '../src/index.js';

test('exports the 2048 functions', () => {
  for (const name of ['canMove', 'hasMoves', 'move', 'slide', 'spawn']) {
    assert.equal(typeof api[name], 'function', name);
  }
});

test('exports the Battleship functions and fleet', () => {
  for (const name of [
    'createEmptyBoard',
    'createRandomBoard',
    'isValidShot',
    'updateBoard',
    'isGameComplete',
    'isShipSunk',
    'getSunkShips',
    'shotOutcome',
    'hideShips',
  ]) {
    assert.equal(typeof api[name], 'function', name);
  }
  assert.equal(api.BOARD_SIZE, 10);
  assert.equal(api.SHIPS.length, 5);
});

test('the functions work together on a plain board under Node', () => {
  const start = api.spawn([
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
    [0, 0, 0, 0],
  ]);
  assert.equal(api.hasMoves(start), true);

  const direction = ['left', 'right', 'up', 'down'].find((d) => api.canMove(start, d));
  const { board, gained } = api.slide(start, direction);
  assert.deepEqual(board, api.move(start, direction));
  assert.equal(gained, 0);
});
