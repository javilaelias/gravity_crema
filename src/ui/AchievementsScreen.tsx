import {
  CheckCircle2,
  Circle,
  Flag,
  Medal,
  Share2,
  Shield,
  Trophy,
  Users,
  Zap,
} from "lucide-react";
import type { ReactNode } from "react";
import { achievementDescription, achievementTitle } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";
import type { AchievementId, AchievementView } from "../services/localAchievements";

interface AchievementsScreenProps {
  achievements: AchievementView[];
}

function achievementIcon(id: AchievementId): ReactNode {
  switch (id) {
    case "first_match":
      return <Flag size={21} aria-hidden="true" />;
    case "first_merge":
      return <Zap size={21} aria-hidden="true" />;
    case "rank_capitan":
      return <Shield size={21} aria-hidden="true" />;
    case "rank_campeon":
      return <Trophy size={21} aria-hidden="true" />;
    case "rank_eterno":
      return <Medal size={21} aria-hidden="true" />;
    case "first_win":
      return <CheckCircle2 size={21} aria-hidden="true" />;
    case "first_share":
      return <Share2 size={21} aria-hidden="true" />;
    case "ten_matches":
      return <Users size={21} aria-hidden="true" />;
  }
}

export default function AchievementsScreen({
  achievements,
}: AchievementsScreenProps) {
  const { t } = useI18n();
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;

  return (
    <section className="achievements-view" aria-label={t("achievements.label")}>
      <div className="achievements-summary">
        <span>{t("achievements.title")}</span>
        <strong>
          {unlockedCount} / {achievements.length}
        </strong>
      </div>

      <div className="achievements-list">
        {achievements.map((achievement) => {
          const progress = Math.min(achievement.progress, achievement.target);
          const progressPercent = `${(progress / achievement.target) * 100}%`;

          return (
            <article
              className={`achievement-card ${
                achievement.unlocked ? "is-unlocked" : "is-locked"
              }`}
              key={achievement.id}
            >
              <div className="achievement-card__icon">
                {achievement.unlocked ? (
                  achievementIcon(achievement.id)
                ) : (
                  <Circle size={21} aria-hidden="true" />
                )}
              </div>
              <div className="achievement-card__copy">
                <div>
                  <h3>{achievementTitle(t, achievement.id)}</h3>
                  <p>{achievementDescription(t, achievement.id)}</p>
                </div>
                <span>
                  {progress} / {achievement.target}
                </span>
                <div className="achievement-progress" aria-hidden="true">
                  <i style={{ width: progressPercent }} />
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
