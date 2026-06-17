import { Medal, RotateCcw, Share2, Target, Trophy } from "lucide-react";
import type { GameStatus, TileLevel } from "../game/types";

interface GameOverModalProps {
  status: GameStatus;
  score: number;
  bestScore: number;
  highestLevel: TileLevel;
  onContinue: () => void;
  onRestart: () => void;
  onShare: () => void;
}

export default function GameOverModal({
  status,
  score,
  bestScore,
  highestLevel,
  onContinue,
  onRestart,
  onShare,
}: GameOverModalProps) {
  if (status === "playing") {
    return null;
  }

  const isWin = status === "won";
  const isBestScore = score > 0 && score >= bestScore;
  const title = isWin ? "Partido ganado" : "Final del partido";
  const resultCopy = isWin
    ? "Llegaste a la meta. Puedes seguir para buscar una marca mas alta."
    : "Te quedaste sin movimientos. Ajusta el espacio y busca una ficha mas alta.";

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="result-modal">
        <div className="result-modal__badge" aria-hidden="true">
          {isWin ? <Trophy size={30} /> : <Medal size={30} />}
        </div>
        <p className="eyebrow">{isBestScore ? "Nuevo record" : "Resultado"}</p>
        <h2>{title}</h2>
        <p className="result-modal__copy">{resultCopy}</p>

        <div className="result-summary" aria-label="Resumen de partida">
          <div>
            <span>Puntaje</span>
            <strong>{score.toLocaleString("es-PE")}</strong>
          </div>
          <div>
            <span>Mejor ficha</span>
            <strong>{highestLevel.label}</strong>
          </div>
          <div>
            <span>Record</span>
            <strong>{bestScore.toLocaleString("es-PE")}</strong>
          </div>
        </div>

        <div className="result-goal">
          <Target size={18} aria-hidden="true" />
          <span>
            {isWin
              ? "Objetivo completado. Sigue si quieres ir por gloria maxima."
              : "Prioriza esquinas y libera espacio antes de fusionar."}
          </span>
        </div>

        <div className="modal-actions modal-actions--stacked">
          {isWin ? (
            <button className="button button--secondary" type="button" onClick={onContinue}>
              Seguir jugando
            </button>
          ) : null}
          <button className="button" type="button" onClick={onRestart}>
            <RotateCcw size={18} aria-hidden="true" />
            Otra partida
          </button>
          <button className="button button--secondary" type="button" onClick={onShare}>
            <Share2 size={18} aria-hidden="true" />
            Compartir resultado
          </button>
        </div>
      </div>
    </div>
  );
}
