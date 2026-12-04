import { Medal, RotateCcw, Share2, Target, Trophy } from "lucide-react";
import type { GameStatus, TileLevel } from "../game/types";
import { tileLabel } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";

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
  const { t, locale } = useI18n();

  if (status === "playing") {
    return null;
  }

  const isWin = status === "won";
  const isBestScore = score > 0 && score >= bestScore;
  const title = isWin ? t("gameOver.winTitle") : t("gameOver.loseTitle");
  const resultCopy = isWin ? t("gameOver.winCopy") : t("gameOver.loseCopy");

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="result-modal">
        <div className="result-modal__badge" aria-hidden="true">
          {isWin ? <Trophy size={30} /> : <Medal size={30} />}
        </div>
        <p className="eyebrow">{isBestScore ? t("gameOver.newBest") : t("gameOver.result")}</p>
        <h2>{title}</h2>
        <p className="result-modal__copy">{resultCopy}</p>

        <div className="result-summary" aria-label={t("gameOver.summary")}>
          <div>
            <span>{t("gameOver.score")}</span>
            <strong>{score.toLocaleString(locale)}</strong>
          </div>
          <div>
            <span>{t("gameOver.bestTile")}</span>
            <strong>{tileLabel(t, highestLevel)}</strong>
          </div>
          <div>
            <span>{t("gameOver.best")}</span>
            <strong>{bestScore.toLocaleString(locale)}</strong>
          </div>
        </div>

        <div className="result-goal">
          <Target size={18} aria-hidden="true" />
          <span>
            {isWin
              ? t("gameOver.winGoal")
              : t("gameOver.loseGoal")}
          </span>
        </div>

        <div className="modal-actions modal-actions--stacked">
          {isWin ? (
            <button className="button button--secondary" type="button" onClick={onContinue}>
              {t("gameOver.continue")}
            </button>
          ) : null}
          <button className="button" type="button" onClick={onRestart}>
            <RotateCcw size={18} aria-hidden="true" />
            {t("gameOver.restart")}
          </button>
          <button className="button button--secondary" type="button" onClick={onShare}>
            <Share2 size={18} aria-hidden="true" />
            {t("gameOver.share")}
          </button>
        </div>
      </div>
    </div>
  );
}
