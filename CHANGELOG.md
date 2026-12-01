# Changelog

## 1.1.0

Adds the game logic for Battleship. Nothing in the 2048 functions changed.

- `createRandomBoard(random?)` places the five ships on a 10×10 board, horizontally or vertically, without overlapping or leaving the board. `random` makes it repeatable.
- `isValidShot(board, x, y)` says whether a square is on the board and has not been fired at.
- `updateBoard(board, x, y)` returns a new board with the shot recorded, and throws on an invalid shot.
- `isGameComplete(board)` says whether every ship has been sunk.
- `shotOutcome(board, x, y)`, `isShipSunk(board, name)`, and `getSunkShips(board)` report hits and sunk ships.
- `hideShips(board)` returns the board as an opponent may see it, so unsunk ships are never revealed.
- `createEmptyBoard()`, `BOARD_SIZE`, `SHIPS`, and `UNKNOWN_SHIP` are also exported.

## 1.0.1

No changes to the game logic.

- Added `repository`, `bugs`, and `homepage` to `package.json`, so the npm page links to the GitHub repository.
- Added a Svelte 5 example to the README that shows `slide`, `canMove`, `hasMoves`, and `spawn` working together.

## 1.0.0

Initial release.

- `move(board, direction)` slides and merges tiles in any direction and returns a new board.
- `spawn(board, rng?)` places a 2 or 4 in a random empty cell, with an optional `rng` for repeatable results.
- `hasMoves(board)` reports whether the game can continue.
- `canMove(board, direction)` reports whether a single direction would change the board.
- `slide(board, direction)` does the same as `move` and also returns the points earned by the merges.
