import { describe, expect, it } from "vitest";
import { hasAvailableMove, isGameOver } from "./gameOver";
import type { Tile } from "./types";

function makeFullBoard(ranks: number[][]): Tile[] {
  return ranks.flatMap((row, rowIndex) =>
    row.map((rank, colIndex) => ({
      id: `${rowIndex}:${colIndex}`,
      rank,
      row: rowIndex,
      col: colIndex,
      createdAtMove: 0,
    })),
  );
}

describe("game over detection", () => {
  it("returns game over for a full board with no adjacent equal ranks", () => {
    const tiles = makeFullBoard([
      [0, 1, 0, 1],
      [1, 0, 1, 0],
      [0, 1, 0, 1],
      [1, 0, 1, 0],
    ]);

    expect(isGameOver(tiles, 4)).toBe(true);
  });

  it("keeps the game alive when there is an empty cell", () => {
    const tiles = makeFullBoard([
      [0, 1, 0, 1],
      [1, 0, 1, 0],
      [0, 1, 0, 1],
      [1, 0, 1, 0],
    ]).slice(0, -1);

    expect(hasAvailableMove(tiles, 4)).toBe(true);
    expect(isGameOver(tiles, 4)).toBe(false);
  });

  it("keeps the game alive when adjacent ranks can merge", () => {
    const tiles = makeFullBoard([
      [0, 0, 2, 3],
      [4, 5, 6, 7],
      [8, 9, 10, 11],
      [12, 13, 14, 15],
    ]);

    expect(isGameOver(tiles, 4)).toBe(false);
  });
});
