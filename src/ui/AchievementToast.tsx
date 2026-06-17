import { Award, X } from "lucide-react";
import type { AchievementView } from "../services/localAchievements";

interface AchievementToastProps {
  achievement: AchievementView;
  onClose: () => void;
}

export default function AchievementToast({
  achievement,
  onClose,
}: AchievementToastProps) {
  return (
    <aside className="achievement-toast" role="status" aria-live="polite">
      <div className="achievement-toast__icon">
        <Award size={21} aria-hidden="true" />
      </div>
      <div>
        <span>Logro desbloqueado</span>
        <strong>{achievement.title}</strong>
      </div>
      <button
        className="achievement-toast__close"
        type="button"
        onClick={onClose}
        aria-label="Cerrar logro desbloqueado"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </aside>
  );
}
