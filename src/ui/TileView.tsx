import type { CSSProperties } from "react";
import type { Tile, TileLevel } from "../game/types";
import { tileLabel, tileShortLabel } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";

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
  const { t } = useI18n();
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
      aria-label={t("tile.aria", { label: tileLabel(t, level), value: level.value })}
    >
      <span className="tile__value">{level.value}</span>
      <span className="tile__label">{tileShortLabel(t, level)}</span>
    </div>
  );
}
