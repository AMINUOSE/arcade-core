import { BOARD_SIZE, SHIPS } from './fleet.js';

/**
 * A board is BOARD_SIZE rows of BOARD_SIZE cells, read as board[y][x].
 * Each cell is { ship: string | null, shot: boolean }.
 *
 * @returns {{ ship: string | null, shot: boolean }[][]}
 */
export function createEmptyBoard() {
  return Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => ({ ship: null, shot: false }))
  );
}

/** Every way a ship of `length` fits on the board without overlapping another ship. Ships may sit side by side. */
function legalPlacements(board, length) {
  const placements = [];

  for (const horizontal of [true, false]) {
    const maxX = horizontal ? BOARD_SIZE - length : BOARD_SIZE - 1;
    const maxY = horizontal ? BOARD_SIZE - 1 : BOARD_SIZE - length;

    for (let y = 0; y <= maxY; y++) {
      for (let x = 0; x <= maxX; x++) {
        const cells = Array.from({ length }, (_, i) =>
          horizontal ? [x + i, y] : [x, y + i]
        );
        if (cells.every(([cx, cy]) => board[cy][cx].ship === null)) placements.push(cells);
      }
    }
  }

  return placements;
}

/**
 * Places the five ships on a new board, horizontally or vertically, without
 * overlapping or leaving the board. Each ship takes one value from `random`.
 *
 * @param {() => number} [random] returns a number in [0, 1), defaults to Math.random
 * @returns {{ ship: string | null, shot: boolean }[][]}
 */
export function createRandomBoard(random = Math.random) {
  const board = createEmptyBoard();

  for (const { name, length } of SHIPS) {
    const placements = legalPlacements(board, length);
    if (placements.length === 0) throw new Error(`No room left for the ${name}`);

    const index = Math.min(Math.floor(random() * placements.length), placements.length - 1);
    for (const [x, y] of placements[index]) board[y][x].ship = name;
  }

  return board;
}
