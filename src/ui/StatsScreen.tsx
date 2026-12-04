import { Activity, Flag, Medal, Share2, Trophy, Zap } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { TileLevel } from "../game/types";
import { tileLabel, tileShortLabel } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";
import type { LocalPlayerStats } from "../services/localStats";

interface StatsScreenProps {
  bestLevel: TileLevel;
  stats: LocalPlayerStats;
}

interface StatCardProps {
  icon: ReactNode;
  label: string;
  value: string;
}

function tileStyle(level: TileLevel): CSSProperties {
  return {
    "--stats-tile-bg": level.color,
    "--stats-tile-color": level.textColor,
  } as CSSProperties;
}

function StatCard({ icon, label, value }: StatCardProps) {
  return (
    <article className="stats-card">
      {icon}
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

export default function StatsScreen({ bestLevel, stats }: StatsScreenProps) {
  const { t, locale } = useI18n();
  const formatNumber = (value: number) => value.toLocaleString(locale);
  const finishedGames = Math.max(stats.gamesFinished, stats.wins + stats.losses);
  const winRate =
    finishedGames > 0 ? Math.round((stats.wins / finishedGames) * 100) : 0;

  return (
    <section className="stats-view" aria-label={t("stats.label")}>
      <div className="stats-hero">
        <div className="stats-hero__tile" style={tileStyle(bestLevel)}>
          <span>{bestLevel.value}</span>
          <strong>{tileShortLabel(t, bestLevel)}</strong>
        </div>
        <div className="stats-hero__content">
          <span>{t("stats.bestTile")}</span>
          <strong>{tileLabel(t, bestLevel)}</strong>
          <p>{t("stats.record", { score: formatNumber(stats.bestScore) })}</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<Activity size={20} aria-hidden="true" />}
          label={t("stats.games")}
          value={formatNumber(stats.gamesPlayed)}
        />
        <StatCard
          icon={<Medal size={20} aria-hidden="true" />}
          label={t("stats.bestScore")}
          value={formatNumber(stats.bestScore)}
        />
        <StatCard
          icon={<Trophy size={20} aria-hidden="true" />}
          label={t("stats.wins")}
          value={formatNumber(stats.wins)}
        />
        <StatCard
          icon={<Flag size={20} aria-hidden="true" />}
          label={t("stats.losses")}
          value={formatNumber(stats.losses)}
        />
        <StatCard
          icon={<Share2 size={20} aria-hidden="true" />}
          label={t("stats.shares")}
          value={formatNumber(stats.shares)}
        />
        <StatCard
          icon={<Zap size={20} aria-hidden="true" />}
          label={t("stats.winRate")}
          value={`${winRate}%`}
        />
      </div>
    </section>
  );
}
