import { UNKNOWN_SHIP } from './fleet.js';
import { getSunkShips } from './shots.js';

/**
 * The board as the opponent may see it. Untouched ships and misses show no
 * ship, a hit on a ship that is still afloat shows UNKNOWN_SHIP, and a ship
 * that is completely sunk shows its real name. The input is not modified.
 *
 * @param {{ ship: string | null, shot: boolean }[][]} board
 * @returns {{ ship: string | null, shot: boolean }[][]}
 */
export function hideShips(board) {
  const sunk = new Set(getSunkShips(board));

  return board.map((row) =>
    row.map(({ ship, shot }) => {
      if (ship === null || !shot) return { ship: null, shot };
      return { ship: sunk.has(ship) ? ship : UNKNOWN_SHIP, shot };
    })
  );
}
