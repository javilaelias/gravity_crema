import { Lock, Trophy } from "lucide-react";
import type { CSSProperties } from "react";
import type { GameConfig, TileLevel } from "../game/types";

interface CollectionScreenProps {
  bestRank: number;
  config: GameConfig;
  currentRank: number;
}

const descriptions: Record<string, string> = {
  hincha: "La voz que empieza todo.",
  socio: "Pertenencia y constancia.",
  canterano: "Promesa lista para crecer.",
  debutante: "Primer paso en la cancha.",
  titular: "Ya sostiene el partido.",
  goleador: "El momento que se grita.",
  capitan: "Mando, temple y garra.",
  idolo: "Recuerdo que no se borra.",
  campeon: "La meta se vuelve copa.",
  leyenda: "El nombre queda en la historia.",
  eterno: "La gloria principal del juego.",
  "gloria-maxima": "Postgame para partidas raras.",
};

function cardStyle(level: TileLevel): CSSProperties {
  return {
    "--collection-bg": level.color,
    "--collection-color": level.textColor,
  } as CSSProperties;
}

export default function CollectionScreen({
  bestRank,
  config,
  currentRank,
}: CollectionScreenProps) {
  const currentLevel =
    config.tileLevels.find((level) => level.rank === currentRank) ??
    config.tileLevels[0];

  return (
    <section className="collection-view" aria-label="Colección de fichas">
      <div className="collection-summary">
        <div>
          <span>Desbloqueadas</span>
          <strong>
            {Math.min(bestRank + 1, config.tileLevels.length)} /{" "}
            {config.tileLevels.length}
          </strong>
        </div>
        <div>
          <span>Actual</span>
          <strong>{currentLevel.shortLabel}</strong>
        </div>
      </div>

      <div className="collection-grid">
        {config.tileLevels.map((level) => {
          const unlocked = level.rank <= bestRank;

          return (
            <article
              className={`collection-card ${unlocked ? "is-unlocked" : "is-locked"}`}
              key={level.key}
              style={cardStyle(level)}
            >
              <div className="collection-card__tile">
                {unlocked ? (
                  <>
                    <span>{level.value}</span>
                    <strong>{level.shortLabel}</strong>
                  </>
                ) : (
                  <Lock size={24} aria-hidden="true" />
                )}
              </div>
              <div className="collection-card__copy">
                <div>
                  <h3>{unlocked ? level.label : "Bloqueado"}</h3>
                  <p>{unlocked ? descriptions[level.key] : "Sigue fusionando."}</p>
                </div>
                {level.milestone ? (
                  <Trophy size={18} aria-label="Hito de progresión" />
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
