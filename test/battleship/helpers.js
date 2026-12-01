import { SHIPS } from '../../src/battleship/fleet.js';

/** A small repeatable random number generator, so board tests never flake. */
export function seeded(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** x, y of every cell holding the named ship. */
export function positions(board, name) {
  const found = [];
  board.forEach((row, y) =>
    row.forEach((cell, x) => {
      if (cell.ship === name) found.push([x, y]);
    })
  );
  return found;
}

/** Fires at every cell of the named ship, writing the shot straight onto a copy. */
export function sinkShip(board, name) {
  const copy = board.map((row) => row.map((cell) => ({ ...cell })));
  for (const [x, y] of positions(copy, name)) copy[y][x].shot = true;
  return copy;
}

export const shipNames = SHIPS.map((ship) => ship.name);
