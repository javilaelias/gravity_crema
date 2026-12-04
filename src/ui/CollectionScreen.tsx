import { Lock, Trophy } from "lucide-react";
import type { CSSProperties } from "react";
import type { GameConfig, TileLevel } from "../game/types";
import { tileDescription, tileLabel, tileShortLabel } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";

interface CollectionScreenProps {
  bestRank: number;
  config: GameConfig;
  currentRank: number;
}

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
  const { t } = useI18n();
  const currentLevel =
    config.tileLevels.find((level) => level.rank === currentRank) ??
    config.tileLevels[0];

  return (
    <section className="collection-view" aria-label={t("collection.label")}>
      <div className="collection-summary">
        <div>
          <span>{t("collection.unlocked")}</span>
          <strong>
            {Math.min(bestRank + 1, config.tileLevels.length)} /{" "}
            {config.tileLevels.length}
          </strong>
        </div>
        <div>
          <span>{t("collection.current")}</span>
          <strong>{tileShortLabel(t, currentLevel)}</strong>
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
                    <strong>{tileShortLabel(t, level)}</strong>
                  </>
                ) : (
                  <Lock size={24} aria-hidden="true" />
                )}
              </div>
              <div className="collection-card__copy">
                <div>
                  <h3>{unlocked ? tileLabel(t, level) : t("collection.locked")}</h3>
                  <p>
                    {unlocked ? tileDescription(t, level) : t("collection.lockedHint")}
                  </p>
                </div>
                {level.milestone ? (
                  <Trophy size={18} aria-label={t("collection.milestone")} />
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
