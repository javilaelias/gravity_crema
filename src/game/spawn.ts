import { getEmptyCells } from "./board";
import { randomFromKey, weightedPick } from "./rng";
import type { GameConfig, GameState } from "./types";

export function spawnTile(state: GameState, config: GameConfig): GameState {
  const emptyCells = getEmptyCells(state.tiles, state.boardSize);

  if (emptyCells.length === 0) {
    return state;
  }

  const cellRoll = randomFromKey(
    `${state.seed}:cell:${state.moveIndex}:${state.nextTileId}`,
  );
  const rankRoll = randomFromKey(
    `${state.seed}:rank:${state.moveIndex}:${state.nextTileId}`,
  );
  const cell = emptyCells[Math.floor(cellRoll * emptyCells.length)];
  const pickedRank = weightedPick(config.spawnWeights, rankRoll).rank;

  return {
    ...state,
    tiles: [
      ...state.tiles,
      {
        id: `t${state.nextTileId}`,
        rank: pickedRank,
        row: cell.row,
        col: cell.col,
        createdAtMove: state.moveIndex,
      },
    ],
    nextTileId: state.nextTileId + 1,
  };
}
