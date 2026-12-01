# @aminuose/arcade-core

Pure game logic for 2048 and Battleship. Every function takes a board and returns a new one, with no side effects. The package does not import Svelte, does not touch the DOM, and runs under plain Node or in any browser.

## Install

```sh
npm install @aminuose/arcade-core
```

## Usage

```js
import { move, spawn, hasMoves, canMove } from '@aminuose/arcade-core';

let board = [
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
  [0, 0, 0, 0],
];

board = spawn(spawn(board));

if (canMove(board, 'left')) {
  board = spawn(move(board, 'left'));
}

if (!hasMoves(board)) {
  console.log('Game over');
}
```

## Using it in a Svelte 5 app

The package never imports Svelte, so the component below is the only place that knows about it. It keeps the board in `$state`, derives game over from it, and uses `slide` to get the points for each move.

```svelte
<script>
  import { slide, spawn, canMove, hasMoves } from '@aminuose/arcade-core';

  const emptyBoard = () => Array.from({ length: 4 }, () => [0, 0, 0, 0]);
  const keys = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' };

  let board = $state(spawn(spawn(emptyBoard())));
  let score = $state(0);
  let gameOver = $derived(!hasMoves(board));

  function play(direction) {
    if (!canMove(board, direction)) return;
    const result = slide(board, direction);
    board = spawn(result.board);
    score += result.gained;
  }

  function onkeydown(event) {
    const direction = keys[event.key];
    if (direction) {
      event.preventDefault();
      play(direction);
    }
  }
</script>

<svelte:window {onkeydown} />

<p>Score: {score}</p>
{#if gameOver}<p>Game over</p>{/if}
```

## Board and directions

A board is a 4×4 array of rows. `0` is an empty cell and every other value is a tile.
Directions are `'left'`, `'right'`, `'up'`, and `'down'`.

## API

### `move(board, direction)`

Slides every tile as far as it can go in `direction`, merges equal neighbours once each, and returns the new board. The input board is not modified. Throws if `direction` is not one of the four above.

```js
move([[2, 2, 2, 2], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left')[0];
// [4, 4, 0, 0]
```

A tile merges at most once per move, so `2 2 2 2` becomes `4 4` and `4 4 8` becomes `8 8`.

### `spawn(board, rng?)`

Puts a new `2` (90% of the time) or `4` (10%) in a random empty cell and returns the new board. If the board is full, an unchanged copy is returned.

`rng` is an optional function that returns a number in `[0, 1)`. It defaults to `Math.random`. It is called once to pick the cell and once to pick the value, so the same sequence of values always produces the same board.

### `hasMoves(board)`

Returns `true` if any direction would still change the board, and `false` when the game is over.

### `canMove(board, direction)`

Returns `true` if sliding in `direction` would change the board, and `false` if nothing would happen. A move that changes nothing should not spawn a new tile.

### `slide(board, direction)`

Does the same work as `move` and also reports the points earned. Returns `{ board, gained }`, where `gained` is the total of every tile created by a merge.

```js
slide([[2, 2, 4, 4], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]], 'left').gained;
// 4 + 8 = 12
```

## Battleship

Boards are 10×10, read as `board[y][x]`, so `x` is the column and `y` is the row. Each cell is `{ ship, shot }`, where `ship` is the name of the ship on that square (or `null`) and `shot` says whether it has been fired at. A hit is a shot cell with a ship, and a miss is a shot cell with no ship.

The fleet is in `SHIPS`: carrier (5), battleship (4), cruiser (3), submarine (3), and destroyer (2).

```js
import {
  createRandomBoard,
  isValidShot,
  updateBoard,
  shotOutcome,
  isGameComplete,
  hideShips,
} from '@aminuose/arcade-core';

let board = createRandomBoard();

if (isValidShot(board, 3, 4)) {
  board = updateBoard(board, 3, 4);
  console.log(shotOutcome(board, 3, 4)); // { result: 'miss' | 'hit' | 'sunk', ship? }
}

if (isGameComplete(board)) console.log('All ships sunk');

const forOpponent = hideShips(board); // safe to send to the other player
```

### `createRandomBoard(random?)`

Places all five ships horizontally or vertically, never overlapping and never off the board, and returns the board. `random` returns a number in `[0, 1)` and defaults to `Math.random`; it is called once per ship, so the same sequence of values gives the same board.

### `isValidShot(board, x, y)`

Returns `true` if `(x, y)` is on the board and has not been fired at yet.

### `updateBoard(board, x, y)`

Returns a new board with the shot recorded. The input board is not modified. It throws if the shot is off the board or a repeat, so check `isValidShot` first.

### `isGameComplete(board)`

Returns `true` when no ship has an unhit square left.

### `shotOutcome(board, x, y)`

Call it on the board returned by `updateBoard`. It returns `{ result: 'miss' }`, `{ result: 'hit' }`, or `{ result: 'sunk', ship }`. The ship's name is only included once it is sunk, so the result is safe to send to the player who fired.

### `isShipSunk(board, name)` and `getSunkShips(board)`

`isShipSunk` says whether every square of one ship has been hit, and `getSunkShips` lists the sunk ships in fleet order.

### `hideShips(board)`

Returns the board as an opponent may see it. Ships that have not been hit and misses show `ship: null`. A hit on a ship that is still afloat shows `ship: 'unknown'` (`UNKNOWN_SHIP`), and a sunk ship shows its real name on every square. Use it before sending a board to the other player, so their ships are never in the response.

### `createEmptyBoard()`

Returns a board with no ships and no shots.

## Development

```sh
npm test
```
