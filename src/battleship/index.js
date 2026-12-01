export { BOARD_SIZE, SHIPS, UNKNOWN_SHIP } from './fleet.js';
export { createEmptyBoard, createRandomBoard } from './board.js';
export {
  isValidShot,
  updateBoard,
  isShipSunk,
  getSunkShips,
  isGameComplete,
  shotOutcome,
} from './shots.js';
export { hideShips } from './view.js';
