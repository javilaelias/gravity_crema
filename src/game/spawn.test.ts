import { describe, expect, it } from "vitest";
import { spawnTile } from "./spawn";
import type { GameConfig, GameState } from "./types";

const config: GameConfig = {
  id: "test-config",
  boardSize: 4,
  winRank: 10,
  spawnWeights: [{ rank: 3, weight: 100 }],
  tileLevels: [],
  theme: {
    name: "Test",
    background: "#000",
    board: "#000",
    accent: "#000",
  },
};

function state(tileCount = 0): GameState {
  return {
    status: "playing",
    seed: "spawn-test",
    moveIndex: 2,
    boardSize: 4,
    tiles: Array.from({ length: tileCount }, (_, index) => ({
      id: `t${index}`,
      rank: index,
      row: Math.floor(index / 4),
      col: index % 4,
      createdAtMove: 0,
    })),
    score: 0,
    bestScore: 0,
    bestRank: 0,
    hasWon: false,
    reviveUsed: false,
    nextTileId: 99,
  };
}

describe("spawnTile", () => {
  it("adds exactly one tile using configured rank weights", () => {
    const result = spawnTile(state(), config);

    expect(result.tiles).toHaveLength(1);
    expect(result.tiles[0]).toMatchObject({
      id: "t99",
      rank: 3,
      createdAtMove: 2,
    });
    expect(result.nextTileId).toBe(100);
  });

  it("does not add a tile when the board is full", () => {
    const full = state(16);
    const result = spawnTile(full, config);

    expect(result).toBe(full);
  });
});
