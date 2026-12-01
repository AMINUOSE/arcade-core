export const BOARD_SIZE = 10;

export const SHIPS = [
  { name: 'carrier', length: 5 },
  { name: 'battleship', length: 4 },
  { name: 'cruiser', length: 3 },
  { name: 'submarine', length: 3 },
  { name: 'destroyer', length: 2 },
];

/** Stands in for a ship's name on an opponent's board until that ship is sunk. */
export const UNKNOWN_SHIP = 'unknown';
