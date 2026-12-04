import { X } from "lucide-react";
import type { GameConfig, TileLevel } from "../game/types";
import { tileLabel } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";
import TutorialStory from "./TutorialStory";

interface HowToPlayModalProps {
  config: GameConfig;
  targetLevel: TileLevel;
  onClose: () => void;
}

export default function HowToPlayModal({
  config,
  targetLevel,
  onClose,
}: HowToPlayModalProps) {
  const { t } = useI18n();

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <section className="help-modal" aria-labelledby="help-title">
        <div className="help-modal__header">
          <div>
            <p className="eyebrow">{t("help.eyebrow")}</p>
            <h2 id="help-title">{t("help.title")}</h2>
          </div>
          <button
            className="icon-button icon-button--soft"
            type="button"
            onClick={onClose}
            aria-label={t("help.close")}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <TutorialStory config={config} targetLevel={targetLevel} />

        <div className="help-goal">
          <span>{t("help.goal")}</span>
          <strong>{t("help.goalValue", { target: tileLabel(t, targetLevel) })}</strong>
        </div>

        <button className="button help-modal__button" type="button" onClick={onClose}>
          {t("help.ok")}
        </button>
      </section>
    </div>
  );
}
