import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRandomBoard } from '../../src/battleship/board.js';
import { UNKNOWN_SHIP } from '../../src/battleship/fleet.js';
import { updateBoard } from '../../src/battleship/shots.js';
import { hideShips } from '../../src/battleship/view.js';
import { seeded, positions, sinkShip, shipNames } from './helpers.js';

const fresh = () => createRandomBoard(seeded(11));

test('a board with no shots reveals nothing', () => {
  const hidden = hideShips(fresh());
  assert.ok(hidden.flat().every((cell) => cell.ship === null && cell.shot === false));
});

test('the hidden board of a fresh game contains no ship names at all', () => {
  const text = JSON.stringify(hideShips(fresh()));
  for (const name of shipNames) assert.equal(text.includes(name), false, name);
});

test('a hit on a ship still afloat is shown without its name', () => {
  const board = fresh();
  const [x, y] = positions(board, 'cruiser')[0];
  const hidden = hideShips(updateBoard(board, x, y));

  assert.deepEqual(hidden[y][x], { ship: UNKNOWN_SHIP, shot: true });
  assert.equal(JSON.stringify(hidden).includes('cruiser'), false);
});

test('a miss is shown as a shot with no ship', () => {
  const board = fresh();
  const [x, y] = [...Array(100).keys()]
    .map((i) => [i % 10, Math.floor(i / 10)])
    .find(([cx, cy]) => board[cy][cx].ship === null);
  assert.deepEqual(hideShips(updateBoard(board, x, y))[y][x], { ship: null, shot: true });
});

test('ships that were not hit stay hidden even when others are', () => {
  const board = fresh();
  const [x, y] = positions(board, 'carrier')[0];
  const text = JSON.stringify(hideShips(updateBoard(board, x, y)));
  for (const name of shipNames) assert.equal(text.includes(name), false, name);
});

test('a sunk ship is revealed by name on every one of its cells', () => {
  const board = sinkShip(fresh(), 'submarine');
  const hidden = hideShips(board);

  for (const [x, y] of positions(board, 'submarine')) {
    assert.deepEqual(hidden[y][x], { ship: 'submarine', shot: true });
  }
  assert.equal(JSON.stringify(hidden).includes('carrier'), false);
});

test('only the sunk ship is named when others are merely hit', () => {
  const board = sinkShip(fresh(), 'destroyer');
  const [x, y] = positions(board, 'battleship')[0];
  const hidden = hideShips(updateBoard(board, x, y));

  assert.equal(hidden[y][x].ship, UNKNOWN_SHIP);
  assert.equal(hidden.flat().filter((cell) => cell.ship === 'destroyer').length, 2);
});

test('hideShips does not modify the real board and returns new cells', () => {
  const board = updateBoard(fresh(), 0, 0);
  const snapshot = JSON.parse(JSON.stringify(board));
  const hidden = hideShips(board);

  assert.deepEqual(board, snapshot);
  assert.notEqual(hidden[0][0], board[0][0]);
});
