import { describe, expect, it } from "vitest";
import { toRankGrid } from "./board";
import { moveTiles } from "./movement";
import type { Direction, GameState, Tile } from "./types";

function tile(id: string, rank: number, row: number, col: number): Tile {
  return { id, rank, row, col, createdAtMove: 0 };
}

function state(tiles: Tile[]): GameState {
  return {
    status: "playing",
    seed: "test-seed",
    moveIndex: 0,
    boardSize: 4,
    tiles,
    score: 0,
    bestScore: 0,
    bestRank: 0,
    hasWon: false,
    reviveUsed: false,
    nextTileId: 20,
  };
}

function ranksAfterMove(tiles: Tile[], direction: Direction): number[][] {
  return toRankGrid(moveTiles(state(tiles), direction).tiles, 4);
}

describe("moveTiles", () => {
  it("merges one pair and keeps the third tile separate", () => {
    const result = moveTiles(
      state([
        tile("a", 0, 0, 0),
        tile("b", 0, 0, 1),
        tile("c", 0, 0, 2),
      ]),
      "left",
    );

    expect(toRankGrid(result.tiles, 4)[0]).toEqual([1, 0, -1, -1]);
    expect(result.scoreDelta).toBe(4);
    expect(result.mergeCount).toBe(1);
    expect(result.changed).toBe(true);
  });

  it("supports two independent merges in a single row", () => {
    const result = moveTiles(
      state([
        tile("a", 0, 0, 0),
        tile("b", 0, 0, 1),
        tile("c", 1, 0, 2),
        tile("d", 1, 0, 3),
      ]),
      "left",
    );

    expect(toRankGrid(result.tiles, 4)[0]).toEqual([1, 2, -1, -1]);
    expect(result.scoreDelta).toBe(12);
    expect(result.mergeCount).toBe(2);
  });

  it("does not report a change when the board cannot move", () => {
    const result = moveTiles(state([tile("a", 0, 0, 0)]), "left");

    expect(result.changed).toBe(false);
    expect(result.scoreDelta).toBe(0);
  });

  it("moves tiles toward the requested vertical direction", () => {
    expect(ranksAfterMove([tile("a", 2, 3, 1)], "up")).toEqual([
      [-1, 2, -1, -1],
      [-1, -1, -1, -1],
      [-1, -1, -1, -1],
      [-1, -1, -1, -1],
    ]);
  });
});
