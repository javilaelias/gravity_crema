import type { CSSProperties } from "react";
import { ArrowLeft, CircleAlert, Sparkles, Trophy } from "lucide-react";
import type { GameConfig, TileLevel } from "../game/types";
import type { MessageKey } from "../i18n";
import { tileLabel, tileShortLabel } from "../i18n/content";
import { useI18n } from "../i18n/I18nProvider";

interface TutorialStoryProps {
  config: GameConfig;
  targetLevel: TileLevel;
}

interface DemoRound {
  id: string;
  level: number;
  player: MessageKey;
  game: MessageKey;
  mergeRanks: [number, number];
  resultRank: number;
  spawnRank: number;
}

const demoRounds: DemoRound[] = [
  {
    id: "round1",
    level: 1,
    player: "tutorial.round1.player",
    game: "tutorial.round1.game",
    mergeRanks: [0, 0],
    resultRank: 1,
    spawnRank: 0,
  },
  {
    id: "round2",
    level: 2,
    player: "tutorial.round2.player",
    game: "tutorial.round2.game",
    mergeRanks: [1, 1],
    resultRank: 2,
    spawnRank: 0,
  },
  {
    id: "round3",
    level: 3,
    player: "tutorial.round3.player",
    game: "tutorial.round3.game",
    mergeRanks: [2, 2],
    resultRank: 3,
    spawnRank: 1,
  },
];

function getLevel(config: GameConfig, rank: number): TileLevel {
  return config.tileLevels[rank] ?? config.tileLevels[0];
}

function TutorialTile({
  config,
  rank,
  small = false,
}: {
  config: GameConfig;
  rank: number;
  small?: boolean;
}) {
  const { t } = useI18n();
  const level = getLevel(config, rank);

  return (
    <span
      className={small ? "tutorial-tile tutorial-tile--small" : "tutorial-tile"}
      style={
        {
          "--tutorial-tile-bg": level.color,
          "--tutorial-tile-color": level.textColor,
        } as CSSProperties
      }
    >
      <b>{level.value}</b>
      <em>{tileShortLabel(t, level)}</em>
    </span>
  );
}

function DemoBoard({ config, round }: { config: GameConfig; round: DemoRound }) {
  const cells: Array<number | null> = [
    round.resultRank,
    round.spawnRank,
    null,
    null,
    null,
    round.spawnRank,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
  ];

  return (
    <div className="tutorial-board" aria-hidden="true">
      {cells.map((rank, index) => (
        <span className="tutorial-board__cell" key={`${round.id}-${index}`}>
          {rank === null ? null : <TutorialTile config={config} rank={rank} small />}
        </span>
      ))}
    </div>
  );
}

export default function TutorialStory({ config, targetLevel }: TutorialStoryProps) {
  const { t } = useI18n();

  return (
    <section className="tutorial-story" aria-label={t("tutorial.label")}>
      <div className="tutorial-story__intro">
        <Sparkles size={17} aria-hidden="true" />
        <p>{t("tutorial.intro")}</p>
      </div>

      <div className="tutorial-rounds">
        {demoRounds.map((round) => (
          <article className="tutorial-round" key={round.id}>
            <div className="tutorial-round__header">
              <strong>{t("tutorial.level", { n: round.level })}</strong>
              <span>
                {t("tutorial.result", {
                  from: tileLabel(t, getLevel(config, round.mergeRanks[0])),
                  to: tileLabel(t, getLevel(config, round.resultRank)),
                })}
              </span>
            </div>

            <div className="tutorial-turns">
              <div className="tutorial-turn tutorial-turn--player">
                <span>{t("tutorial.me")}</span>
                <p>
                  <ArrowLeft size={16} aria-hidden="true" />
                  {t(round.player)}
                </p>
              </div>
              <div className="tutorial-formula" aria-hidden="true">
                <TutorialTile config={config} rank={round.mergeRanks[0]} small />
                <span>+</span>
                <TutorialTile config={config} rank={round.mergeRanks[1]} small />
                <span>=</span>
                <TutorialTile config={config} rank={round.resultRank} small />
              </div>
              <div className="tutorial-turn tutorial-turn--game">
                <span>{t("tutorial.game")}</span>
                <p>{t(round.game)}</p>
              </div>
            </div>

            <DemoBoard config={config} round={round} />
          </article>
        ))}
      </div>

      <div className="tutorial-outcome">
        <div>
          <Trophy size={18} aria-hidden="true" />
          <p>
            {t("tutorial.winBefore")} <strong>{tileLabel(t, targetLevel)}</strong>.
          </p>
        </div>
        <div>
          <CircleAlert size={18} aria-hidden="true" />
          <p>{t("tutorial.lose")}</p>
        </div>
      </div>
    </section>
  );
}
