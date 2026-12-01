import { test } from 'node:test';
import assert from 'node:assert/strict';
import { BOARD_SIZE, SHIPS } from '../../src/battleship/fleet.js';
import { createEmptyBoard, createRandomBoard } from '../../src/battleship/board.js';
import { seeded, positions } from './helpers.js';

test('the fleet is the five standard ships on a 10 by 10 board', () => {
  assert.equal(BOARD_SIZE, 10);
  assert.deepEqual(
    SHIPS.map(({ name, length }) => [name, length]),
    [['carrier', 5], ['battleship', 4], ['cruiser', 3], ['submarine', 3], ['destroyer', 2]]
  );
});

test('an empty board is 10 by 10 with no ships and no shots', () => {
  const board = createEmptyBoard();
  assert.equal(board.length, 10);
  for (const row of board) assert.equal(row.length, 10);
  assert.ok(board.flat().every((cell) => cell.ship === null && cell.shot === false));
});

test('cells are separate objects, not shared references', () => {
  const board = createEmptyBoard();
  board[0][0].shot = true;
  assert.equal(board[0][1].shot, false);
  assert.equal(board[1][0].shot, false);
});

test('a random board holds every ship at its full length and nothing else', () => {
  const board = createRandomBoard(seeded(1));
  for (const { name, length } of SHIPS) assert.equal(positions(board, name).length, length);
  assert.equal(board.flat().filter((cell) => cell.ship !== null).length, 17);
  assert.ok(board.flat().every((cell) => cell.shot === false));
});

test('every ship sits in a straight, unbroken line', () => {
  for (let seed = 0; seed < 200; seed++) {
    const board = createRandomBoard(seeded(seed));
    for (const { name } of SHIPS) {
      const cells = positions(board, name);
      const xs = cells.map(([x]) => x);
      const ys = cells.map(([, y]) => y);
      const horizontal = new Set(ys).size === 1;
      const vertical = new Set(xs).size === 1;
      assert.ok(horizontal || vertical, `${name} is not in a line (seed ${seed})`);

      const run = (horizontal ? xs : ys).sort((a, b) => a - b);
      run.forEach((value, i) => assert.equal(value, run[0] + i, `${name} has a gap (seed ${seed})`));
    }
  }
});

test('the same random function gives the same board', () => {
  assert.deepEqual(createRandomBoard(seeded(42)), createRandomBoard(seeded(42)));
});

test('different random functions give different boards', () => {
  const boards = new Set();
  for (let seed = 0; seed < 20; seed++) boards.add(JSON.stringify(createRandomBoard(seeded(seed))));
  assert.ok(boards.size > 15);
});

test('ships use both horizontal and vertical placement', () => {
  let horizontal = 0;
  let vertical = 0;
  for (let seed = 0; seed < 100; seed++) {
    const cells = positions(createRandomBoard(seeded(seed)), 'carrier');
    if (new Set(cells.map(([, y]) => y)).size === 1) horizontal++;
    else vertical++;
  }
  assert.ok(horizontal > 20 && vertical > 20);
});

test('extreme random values still place every ship', () => {
  for (const value of [0, 0.5, 0.999999]) {
    const board = createRandomBoard(() => value);
    assert.equal(board.flat().filter((cell) => cell.ship !== null).length, 17);
  }
});

test('works with the default Math.random', () => {
  for (let i = 0; i < 100; i++) {
    const board = createRandomBoard();
    assert.equal(board.flat().filter((cell) => cell.ship !== null).length, 17);
  }
});
