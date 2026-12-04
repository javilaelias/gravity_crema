import { Award, X } from "lucide-react";
import { achievementTitle } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";
import type { AchievementView } from "../services/localAchievements";

interface AchievementToastProps {
  achievement: AchievementView;
  onClose: () => void;
}

export default function AchievementToast({
  achievement,
  onClose,
}: AchievementToastProps) {
  const { t } = useI18n();

  return (
    <aside className="achievement-toast" role="status" aria-live="polite">
      <div className="achievement-toast__icon">
        <Award size={21} aria-hidden="true" />
      </div>
      <div>
        <span>{t("achievements.unlocked")}</span>
        <strong>{achievementTitle(t, achievement.id)}</strong>
      </div>
      <button
        className="achievement-toast__close"
        type="button"
        onClick={onClose}
        aria-label={t("achievements.closeToast")}
      >
        <X size={18} aria-hidden="true" />
      </button>
    </aside>
  );
}
