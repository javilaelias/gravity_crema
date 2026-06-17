import type { CSSProperties } from "react";
import { ArrowLeft, CircleAlert, Sparkles, Trophy } from "lucide-react";
import type { GameConfig, TileLevel } from "../game/types";

interface TutorialStoryProps {
  config: GameConfig;
  targetLevel: TileLevel;
}

interface DemoRound {
  title: string;
  player: string;
  game: string;
  result: string;
  mergeRanks: [number, number];
  resultRank: number;
  spawnRank: number;
}

const demoRounds: DemoRound[] = [
  {
    title: "Nivel 1",
    player: "Yo deslizo a la izquierda.",
    game: "El juego agrega una ficha nueva.",
    result: "Dos Hincha se vuelven Socio.",
    mergeRanks: [0, 0],
    resultRank: 1,
    spawnRank: 0,
  },
  {
    title: "Nivel 2",
    player: "Yo vuelvo a juntar dos iguales.",
    game: "El tablero responde con otra ficha chica.",
    result: "Dos Socio se vuelven Canterano.",
    mergeRanks: [1, 1],
    resultRank: 2,
    spawnRank: 0,
  },
  {
    title: "Nivel 3",
    player: "Yo sigo ordenando el espacio.",
    game: "El juego presiona llenando casillas.",
    result: "Dos Canterano se vuelven Debutante.",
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
      <em>{level.shortLabel}</em>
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
        <span className="tutorial-board__cell" key={`${round.title}-${index}`}>
          {rank === null ? null : <TutorialTile config={config} rank={rank} small />}
        </span>
      ))}
    </div>
  );
}

export default function TutorialStory({ config, targetLevel }: TutorialStoryProps) {
  return (
    <section className="tutorial-story" aria-label="Demo paso a paso">
      <div className="tutorial-story__intro">
        <Sparkles size={17} aria-hidden="true" />
        <p>
          No juegas contra otra persona. El turno es asi: primero juegas tu,
          luego el tablero responde agregando una ficha. Repite esto hasta ganar
          o quedarte sin espacio.
        </p>
      </div>

      <div className="tutorial-rounds">
        {demoRounds.map((round) => (
          <article className="tutorial-round" key={round.title}>
            <div className="tutorial-round__header">
              <strong>{round.title}</strong>
              <span>{round.result}</span>
            </div>

            <div className="tutorial-turns">
              <div className="tutorial-turn tutorial-turn--player">
                <span>Yo</span>
                <p>
                  <ArrowLeft size={16} aria-hidden="true" />
                  {round.player}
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
                <span>Juego</span>
                <p>{round.game}</p>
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
            Tu ganas cuando creas la ficha <strong>{targetLevel.label}</strong>.
          </p>
        </div>
        <div>
          <CircleAlert size={18} aria-hidden="true" />
          <p>
            El juego gana si llena el tablero y ya no queda ningun movimiento.
          </p>
        </div>
      </div>
    </section>
  );
}
