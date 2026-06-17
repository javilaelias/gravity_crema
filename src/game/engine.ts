import { getHighestRank } from "./board";
import { isGameOver } from "./gameOver";
import { moveTiles } from "./movement";
import { comboBonus } from "./scoring";
import { spawnTile } from "./spawn";
import type { Direction, GameConfig, GameState } from "./types";

function createSeed(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createInitialGame(
  config: GameConfig,
  bestScore = 0,
  bestRank = 0,
): GameState {
  const baseState: GameState = {
    status: "playing",
    seed: createSeed(),
    moveIndex: 0,
    boardSize: config.boardSize,
    tiles: [],
    score: 0,
    bestScore,
    bestRank,
    hasWon: false,
    reviveUsed: false,
    nextTileId: 1,
  };

  return spawnTile(spawnTile(baseState, config), config);
}

export function applyMove(
  state: GameState,
  direction: Direction,
  config: GameConfig,
): GameState {
  if (state.status !== "playing") {
    return state;
  }

  const move = moveTiles(state, direction);

  if (!move.changed) {
    return state;
  }

  const scoreDelta = move.scoreDelta + comboBonus(move.scoreDelta, move.mergeCount);
  const movedState: GameState = {
    ...state,
    tiles: move.tiles,
    score: state.score + scoreDelta,
    moveIndex: state.moveIndex + 1,
    nextTileId: move.nextTileId,
    lastMove: direction,
  };
  const spawnedState = spawnTile(movedState, config);
  const highestRank = getHighestRank(spawnedState.tiles);
  const bestScore = Math.max(spawnedState.bestScore, spawnedState.score);
  const bestRank = Math.max(spawnedState.bestRank, highestRank);
  const reachedWin = !spawnedState.hasWon && highestRank >= config.winRank;
  const status = reachedWin
    ? "won"
    : isGameOver(spawnedState.tiles, spawnedState.boardSize)
      ? "lost"
      : "playing";

  return {
    ...spawnedState,
    status,
    bestScore,
    bestRank,
  };
}
