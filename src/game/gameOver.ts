import type { Tile } from "./types";

function getTile(tiles: Tile[], row: number, col: number): Tile | undefined {
  return tiles.find((tile) => tile.row === row && tile.col === col);
}

export function hasAvailableMove(tiles: Tile[], boardSize: number): boolean {
  if (tiles.length < boardSize * boardSize) {
    return true;
  }

  for (let row = 0; row < boardSize; row += 1) {
    for (let col = 0; col < boardSize; col += 1) {
      const tile = getTile(tiles, row, col);
      const right = getTile(tiles, row, col + 1);
      const down = getTile(tiles, row + 1, col);

      if ((right && right.rank === tile?.rank) || (down && down.rank === tile?.rank)) {
        return true;
      }
    }
  }

  return false;
}

export function isGameOver(tiles: Tile[], boardSize: number): boolean {
  return !hasAvailableMove(tiles, boardSize);
}
