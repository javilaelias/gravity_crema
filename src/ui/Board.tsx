import TileView from "./TileView";
import type { GameConfig, GameState, TileLevel } from "../game/types";
import { useI18n } from "../i18n/I18nProvider";

interface BoardProps {
  config: GameConfig;
  game: GameState;
  onPointerDown: (event: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: React.PointerEvent<HTMLDivElement>) => void;
}

function getLevel(config: GameConfig, rank: number): TileLevel {
  return (
    config.tileLevels.find((level) => level.rank === rank) ??
    config.tileLevels[config.tileLevels.length - 1]
  );
}

export default function Board({
  config,
  game,
  onPointerDown,
  onPointerUp,
}: BoardProps) {
  const { t } = useI18n();

  return (
    <div
      className="board"
      style={{ "--board-size": config.boardSize } as React.CSSProperties}
      onPointerDown={onPointerDown}
      onPointerUp={onPointerUp}
      role="application"
      aria-label={t("board.label")}
    >
      <div className="board__cells" aria-hidden="true">
        {Array.from({ length: config.boardSize * config.boardSize }, (_, index) => (
          <div className="board__cell" key={index} />
        ))}
      </div>
      <div className="board__tiles">
        {game.tiles.map((tile) => (
          <TileView
            boardSize={config.boardSize}
            isFresh={tile.createdAtMove === game.moveIndex}
            key={tile.id}
            level={getLevel(config, tile.rank)}
            tile={tile}
          />
        ))}
      </div>
    </div>
  );
}
