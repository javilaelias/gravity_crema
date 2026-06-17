import type { Tile } from "./types";

export function getHighestRank(tiles: Tile[]): number {
  return tiles.reduce((highest, tile) => Math.max(highest, tile.rank), 0);
}

export function getEmptyCells(
  tiles: Tile[],
  boardSize: number,
): Array<{ row: number; col: number }> {
  const occupied = new Set(tiles.map((tile) => `${tile.row}:${tile.col}`));
  const cells: Array<{ row: number; col: number }> = [];

  for (let row = 0; row < boardSize; row += 1) {
    for (let col = 0; col < boardSize; col += 1) {
      if (!occupied.has(`${row}:${col}`)) {
        cells.push({ row, col });
      }
    }
  }

  return cells;
}

export function toRankGrid(tiles: Tile[], boardSize: number): number[][] {
  const grid = Array.from({ length: boardSize }, () =>
    Array.from({ length: boardSize }, () => -1),
  );

  for (const tile of tiles) {
    grid[tile.row][tile.col] = tile.rank;
  }

  return grid;
}

export function areRankGridsEqual(first: number[][], second: number[][]): boolean {
  return first.every((row, rowIndex) =>
    row.every((rank, colIndex) => rank === second[rowIndex][colIndex]),
  );
}
