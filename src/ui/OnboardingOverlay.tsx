import { Play } from "lucide-react";
import type { GameConfig, TileLevel } from "../game/types";
import { useI18n } from "../i18n/I18nProvider";
import TutorialStory from "./TutorialStory";

interface OnboardingOverlayProps {
  config: GameConfig;
  targetLevel: TileLevel;
  onStart: () => void;
}

export default function OnboardingOverlay({
  config,
  targetLevel,
  onStart,
}: OnboardingOverlayProps) {
  const { t } = useI18n();

  return (
    <div className="onboarding-backdrop" role="dialog" aria-modal="true">
      <section className="onboarding-panel" aria-labelledby="onboarding-title">
        <p className="eyebrow">{t("onboarding.eyebrow")}</p>
        <h2 id="onboarding-title">{t("onboarding.title")}</h2>
        <p className="onboarding-copy">{t("onboarding.copy")}</p>

        <TutorialStory config={config} targetLevel={targetLevel} />

        <button
          className="button onboarding-button"
          type="button"
          onClick={onStart}
          data-testid="onboarding-start"
        >
          <Play size={18} aria-hidden="true" />
          {t("onboarding.start")}
        </button>
      </section>
    </div>
  );
}
