import type { CSSProperties } from "react";
import type { Tile, TileLevel } from "../game/types";

interface TileViewProps {
  tile: Tile;
  level: TileLevel;
  isFresh: boolean;
  boardSize: number;
}

export default function TileView({
  tile,
  level,
  isFresh,
  boardSize,
}: TileViewProps) {
  const gap = 8;
  const tileWidthPercent = 100 / boardSize;
  const style = {
    "--tile-bg": level.color,
    "--tile-color": level.textColor,
    "--tile-size": `calc(${tileWidthPercent}% - ${
      ((boardSize - 1) * gap) / boardSize
    }px)`,
    left: `calc(${tile.col * tileWidthPercent}% + ${
      (tile.col * gap) / boardSize
    }px)`,
    top: `calc(${tile.row * tileWidthPercent}% + ${
      (tile.row * gap) / boardSize
    }px)`,
  } as CSSProperties;

  return (
    <div
      className={`tile ${isFresh ? "tile--fresh" : ""} ${
        level.milestone ? "tile--milestone" : ""
      }`}
      style={style}
      aria-label={`${level.label}, valor ${level.value}`}
    >
      <span className="tile__value">{level.value}</span>
      <span className="tile__label">{level.shortLabel}</span>
    </div>
  );
}
