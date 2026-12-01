import { BOARD_SIZE, SHIPS } from './fleet.js';

const inRange = (value) => Number.isInteger(value) && value >= 0 && value < BOARD_SIZE;

/**
 * Whether (x, y) is on the board and has not been fired at yet.
 *
 * @param {{ ship: string | null, shot: boolean }[][]} board
 * @param {number} x column, 0 to 9
 * @param {number} y row, 0 to 9
 * @returns {boolean}
 */
export function isValidShot(board, x, y) {
  return inRange(x) && inRange(y) && !board[y][x].shot;
}

/**
 * Records a shot at (x, y) and returns a new board. The input is not modified.
 * Throws if the shot is off the board or a repeat; check isValidShot first.
 *
 * @param {{ ship: string | null, shot: boolean }[][]} board
 * @param {number} x column, 0 to 9
 * @param {number} y row, 0 to 9
 * @returns {{ ship: string | null, shot: boolean }[][]}
 */
export function updateBoard(board, x, y) {
  if (!isValidShot(board, x, y)) throw new Error(`Invalid shot at (${x}, ${y})`);

  return board.map((row, rowIndex) =>
    row.map((cell, colIndex) =>
      rowIndex === y && colIndex === x ? { ...cell, shot: true } : { ...cell }
    )
  );
}

/** Whether every cell of the named ship has been hit. */
export function isShipSunk(board, name) {
  const cells = board.flat().filter((cell) => cell.ship === name);
  return cells.length > 0 && cells.every((cell) => cell.shot);
}

/** Names of the ships that are completely hit, in fleet order. */
export function getSunkShips(board) {
  return SHIPS.map((ship) => ship.name).filter((name) => isShipSunk(board, name));
}

/** True when no ship has an unhit cell left. */
export function isGameComplete(board) {
  return board.flat().every((cell) => cell.ship === null || cell.shot);
}

/**
 * What a shot did, read from the board after updateBoard. The ship's name is
 * only included once it is sunk, so it is safe to send to the shooter.
 *
 * @returns {{ result: 'miss' | 'hit' | 'sunk', ship?: string }}
 */
export function shotOutcome(board, x, y) {
  if (!inRange(x) || !inRange(y) || !board[y][x].shot) {
    throw new Error(`No shot recorded at (${x}, ${y})`);
  }

  const { ship } = board[y][x];
  if (ship === null) return { result: 'miss' };
  return isShipSunk(board, ship) ? { result: 'sunk', ship } : { result: 'hit' };
}
