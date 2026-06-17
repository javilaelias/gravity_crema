import { areRankGridsEqual, toRankGrid } from "./board";
import { tileValue } from "./scoring";
import type { Direction, GameState, MoveResult, Tile } from "./types";

type Coordinate = { row: number; col: number };

function getLineCoordinates(
  boardSize: number,
  direction: Direction,
  lineIndex: number,
): Coordinate[] {
  return Array.from({ length: boardSize }, (_, offset) => {
    switch (direction) {
      case "left":
        return { row: lineIndex, col: offset };
      case "right":
        return { row: lineIndex, col: boardSize - 1 - offset };
      case "up":
        return { row: offset, col: lineIndex };
      case "down":
        return { row: boardSize - 1 - offset, col: lineIndex };
    }
  });
}

function getTileAt(tiles: Tile[], coordinate: Coordinate): Tile | undefined {
  return tiles.find(
    (tile) => tile.row === coordinate.row && tile.col === coordinate.col,
  );
}

export function moveTiles(state: GameState, direction: Direction): MoveResult {
  const movedTiles: Tile[] = [];
  let nextTileId = state.nextTileId;
  let scoreDelta = 0;
  let mergeCount = 0;

  for (let lineIndex = 0; lineIndex < state.boardSize; lineIndex += 1) {
    const coordinates = getLineCoordinates(
      state.boardSize,
      direction,
      lineIndex,
    );
    const compactLine = coordinates
      .map((coordinate) => getTileAt(state.tiles, coordinate))
      .filter((tile): tile is Tile => Boolean(tile));
    const mergedLine: Tile[] = [];

    for (let index = 0; index < compactLine.length; index += 1) {
      const current = compactLine[index];
      const next = compactLine[index + 1];

      if (next && current.rank === next.rank) {
        const rank = current.rank + 1;
        mergedLine.push({
          id: `t${nextTileId}`,
          rank,
          row: -1,
          col: -1,
          createdAtMove: state.moveIndex + 1,
        });
        nextTileId += 1;
        scoreDelta += tileValue(rank);
        mergeCount += 1;
        index += 1;
      } else {
        mergedLine.push({ ...current });
      }
    }

    for (let index = 0; index < mergedLine.length; index += 1) {
      movedTiles.push({
        ...mergedLine[index],
        row: coordinates[index].row,
        col: coordinates[index].col,
      });
    }
  }

  const changed = !areRankGridsEqual(
    toRankGrid(state.tiles, state.boardSize),
    toRankGrid(movedTiles, state.boardSize),
  );

  return {
    changed,
    tiles: movedTiles,
    scoreDelta,
    mergeCount,
    nextTileId,
  };
}
