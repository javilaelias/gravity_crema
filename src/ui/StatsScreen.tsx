import { Activity, Flag, Medal, Share2, Trophy, Zap } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { TileLevel } from "../game/types";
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

function formatNumber(value: number): string {
  return value.toLocaleString("es-PE");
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
  const finishedGames = Math.max(stats.gamesFinished, stats.wins + stats.losses);
  const winRate =
    finishedGames > 0 ? Math.round((stats.wins / finishedGames) * 100) : 0;

  return (
    <section className="stats-view" aria-label="Estadisticas locales">
      <div className="stats-hero">
        <div className="stats-hero__tile" style={tileStyle(bestLevel)}>
          <span>{bestLevel.value}</span>
          <strong>{bestLevel.shortLabel}</strong>
        </div>
        <div className="stats-hero__content">
          <span>Mejor ficha</span>
          <strong>{bestLevel.label}</strong>
          <p>Record: {formatNumber(stats.bestScore)} pts</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          icon={<Activity size={20} aria-hidden="true" />}
          label="Partidas"
          value={formatNumber(stats.gamesPlayed)}
        />
        <StatCard
          icon={<Medal size={20} aria-hidden="true" />}
          label="Mejor puntaje"
          value={formatNumber(stats.bestScore)}
        />
        <StatCard
          icon={<Trophy size={20} aria-hidden="true" />}
          label="Victorias"
          value={formatNumber(stats.wins)}
        />
        <StatCard
          icon={<Flag size={20} aria-hidden="true" />}
          label="Derrotas"
          value={formatNumber(stats.losses)}
        />
        <StatCard
          icon={<Share2 size={20} aria-hidden="true" />}
          label="Shares"
          value={formatNumber(stats.shares)}
        />
        <StatCard
          icon={<Zap size={20} aria-hidden="true" />}
          label="Win rate"
          value={`${winRate}%`}
        />
      </div>
    </section>
  );
}
