import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createEmptyBoard, createRandomBoard } from '../../src/battleship/board.js';
import {
  isValidShot,
  updateBoard,
  isShipSunk,
  getSunkShips,
  isGameComplete,
  shotOutcome,
} from '../../src/battleship/shots.js';
import { seeded, positions, sinkShip, shipNames } from './helpers.js';

const fresh = () => createRandomBoard(seeded(7));

test('isValidShot accepts any square that has not been fired at', () => {
  const board = createEmptyBoard();
  assert.equal(isValidShot(board, 0, 0), true);
  assert.equal(isValidShot(board, 9, 9), true);
  assert.equal(isValidShot(board, 3, 7), true);
});

test('isValidShot rejects a square that was already fired at', () => {
  const board = updateBoard(createEmptyBoard(), 4, 2);
  assert.equal(isValidShot(board, 4, 2), false);
  assert.equal(isValidShot(board, 2, 4), true);
});

test('isValidShot rejects squares off the board and bad values', () => {
  const board = createEmptyBoard();
  for (const [x, y] of [[-1, 0], [0, -1], [10, 0], [0, 10], [1.5, 2], ['3', 3], [NaN, 0], [undefined, 0]]) {
    assert.equal(isValidShot(board, x, y), false, `${x}, ${y}`);
  }
});

test('updateBoard records a hit and a miss', () => {
  const board = fresh();
  const [hitX, hitY] = positions(board, 'carrier')[0];
  const [missX, missY] = [...Array(100).keys()]
    .map((i) => [i % 10, Math.floor(i / 10)])
    .find(([x, y]) => board[y][x].ship === null);

  const after = updateBoard(updateBoard(board, hitX, hitY), missX, missY);
  assert.deepEqual(after[hitY][hitX], { ship: 'carrier', shot: true });
  assert.deepEqual(after[missY][missX], { ship: null, shot: true });
  assert.equal(after.flat().filter((cell) => cell.shot).length, 2);
});

test('updateBoard returns a new board and leaves the old one alone', () => {
  const board = fresh();
  const snapshot = JSON.parse(JSON.stringify(board));
  const after = updateBoard(board, 0, 0);

  assert.notEqual(after, board);
  assert.notEqual(after[0], board[0]);
  assert.notEqual(after[0][0], board[0][0]);
  assert.deepEqual(board, snapshot);
});

test('updateBoard refuses a repeat shot or a square off the board', () => {
  const board = updateBoard(createEmptyBoard(), 1, 1);
  assert.throws(() => updateBoard(board, 1, 1), /Invalid shot/);
  assert.throws(() => updateBoard(board, 10, 0), /Invalid shot/);
  assert.throws(() => updateBoard(board, 0, -1), /Invalid shot/);
});

test('x is the column and y is the row', () => {
  const after = updateBoard(createEmptyBoard(), 7, 2);
  assert.equal(after[2][7].shot, true);
  assert.equal(after[7][2].shot, false);
});

test('a ship is sunk only when every cell is hit', () => {
  const board = fresh();
  const cells = positions(board, 'cruiser');
  assert.equal(isShipSunk(board, 'cruiser'), false);

  let current = board;
  cells.slice(0, -1).forEach(([x, y]) => (current = updateBoard(current, x, y)));
  assert.equal(isShipSunk(current, 'cruiser'), false);

  const [lastX, lastY] = cells.at(-1);
  current = updateBoard(current, lastX, lastY);
  assert.equal(isShipSunk(current, 'cruiser'), true);
  assert.equal(isShipSunk(current, 'carrier'), false);
});

test('isShipSunk is false for a ship that is not on the board', () => {
  assert.equal(isShipSunk(createEmptyBoard(), 'carrier'), false);
});

test('getSunkShips lists the sunk ships in fleet order', () => {
  let board = fresh();
  assert.deepEqual(getSunkShips(board), []);
  board = sinkShip(sinkShip(board, 'destroyer'), 'carrier');
  assert.deepEqual(getSunkShips(board), ['carrier', 'destroyer']);
});

test('the game is not complete until every ship is sunk', () => {
  let board = fresh();
  assert.equal(isGameComplete(board), false);

  for (const name of shipNames.slice(0, -1)) board = sinkShip(board, name);
  assert.equal(isGameComplete(board), false);

  board = sinkShip(board, shipNames.at(-1));
  assert.equal(isGameComplete(board), true);
});

test('misses do not finish the game', () => {
  let board = fresh();
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) if (board[y][x].ship === null) board = updateBoard(board, x, y);
  }
  assert.equal(isGameComplete(board), false);
});

test('a whole game can be played through to the end', () => {
  let board = fresh();
  let shots = 0;
  for (let y = 0; y < 10; y++) {
    for (let x = 0; x < 10; x++) {
      if (isGameComplete(board)) break;
      if (isValidShot(board, x, y)) {
        board = updateBoard(board, x, y);
        shots++;
      }
    }
  }
  assert.equal(isGameComplete(board), true);
  assert.ok(shots >= 17 && shots <= 100);
});

test('shotOutcome reports a miss, a hit, and a sinking', () => {
  const board = fresh();
  const [first, second] = positions(board, 'destroyer');

  const [mx, my] = [...Array(100).keys()]
    .map((i) => [i % 10, Math.floor(i / 10)])
    .find(([x, y]) => board[y][x].ship === null);
  const afterMiss = updateBoard(board, mx, my);
  assert.deepEqual(shotOutcome(afterMiss, mx, my), { result: 'miss' });

  const afterHit = updateBoard(board, ...first);
  assert.deepEqual(shotOutcome(afterHit, ...first), { result: 'hit' });

  const afterSunk = updateBoard(afterHit, ...second);
  assert.deepEqual(shotOutcome(afterSunk, ...second), { result: 'sunk', ship: 'destroyer' });
});

test('shotOutcome never names a ship that is still afloat', () => {
  const board = fresh();
  const [x, y] = positions(board, 'carrier')[0];
  assert.equal('ship' in shotOutcome(updateBoard(board, x, y), x, y), false);
});

test('shotOutcome throws for a square that has not been fired at', () => {
  assert.throws(() => shotOutcome(fresh(), 0, 0), /No shot recorded/);
  assert.throws(() => shotOutcome(fresh(), 20, 0), /No shot recorded/);
});
