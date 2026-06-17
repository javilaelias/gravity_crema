import { useEffect, useMemo, useReducer, useRef, useState } from "react";
import {
  Activity,
  Award,
  Download,
  Grid2X2,
  HelpCircle,
  RotateCcw,
  Settings,
  Share2,
  Trophy,
} from "lucide-react";
import {
  hasSeenOnboarding,
  loadSavedGame,
  loadPreferences,
  markOnboardingSeen,
  persistGame,
  persistPreferences,
  resetOnboardingSeen,
  type UserPreferences,
} from "../app/persistence";
import { createGameReducer } from "../app/reducer";
import configData from "../content/onceCremaSafe.json";
import { getHighestRank } from "../game/board";
import { createInitialGame } from "../game/engine";
import type { Direction, GameConfig, GameStatus, TileLevel } from "../game/types";
import { trackGameEvent } from "../services/analytics";
import { playMoveFeedback, vibrateMove } from "../services/feedback";
import {
  loadLocalAchievements,
  subscribeLocalAchievements,
  type AchievementView,
} from "../services/localAchievements";
import { loadLocalStats, subscribeLocalStats } from "../services/localStats";
import { isStandaloneDisplay, type InstallPromptEvent } from "../services/pwa";
import { sharePayload } from "../services/share";
import AchievementToast from "./AchievementToast";
import AchievementsScreen from "./AchievementsScreen";
import Board from "./Board";
import CollectionScreen from "./CollectionScreen";
import GameOverModal from "./GameOverModal";
import HowToPlayModal from "./HowToPlayModal";
import OnboardingOverlay from "./OnboardingOverlay";
import SettingsModal from "./SettingsModal";
import StatsScreen from "./StatsScreen";

const config = configData as GameConfig;
const swipeThreshold = 28;
const appSplashDurationMs = 1300;
const qaHooksEnabled = import.meta.env.VITE_ENABLE_QA_HOOKS === "1";
type ActiveView = "game" | "collection" | "stats" | "achievements";

function AppSplash() {
  return (
    <section className="app-splash" role="status" aria-label="Cargando gravitU">
      <div className="app-splash__mark" aria-hidden="true">
        gU
      </div>
      <div className="app-splash__copy">
        <span>Puzzle futbolero</span>
        <strong>gravitU</strong>
        <p>Fusiona, progresa y rompe tu record.</p>
      </div>
      <div className="app-splash__loader" aria-hidden="true">
        <i />
      </div>
    </section>
  );
}

function getLevel(rank: number): TileLevel {
  return (
    config.tileLevels.find((level) => level.rank === rank) ??
    config.tileLevels[config.tileLevels.length - 1]
  );
}

function getDirection(deltaX: number, deltaY: number): Direction | null {
  if (Math.max(Math.abs(deltaX), Math.abs(deltaY)) < swipeThreshold) {
    return null;
  }

  if (Math.abs(deltaX) > Math.abs(deltaY)) {
    return deltaX > 0 ? "right" : "left";
  }

  return deltaY > 0 ? "down" : "up";
}

export default function App() {
  const reducer = useMemo(() => createGameReducer(config), []);
  const [game, dispatch] = useReducer(
    reducer,
    undefined,
    () => loadSavedGame() ?? createInitialGame(config),
  );
  const [activeView, setActiveView] = useState<ActiveView>("game");
  const [installPrompt, setInstallPrompt] = useState<InstallPromptEvent | null>(
    null,
  );
  const [isStandalone, setIsStandalone] = useState(isStandaloneDisplay);
  const [showOnboarding, setShowOnboarding] = useState(() => !hasSeenOnboarding());
  const [showHelp, setShowHelp] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showAppSplash, setShowAppSplash] = useState(true);
  const [qaForcedStatus, setQaForcedStatus] = useState<GameStatus | null>(null);
  const [preferences, setPreferences] = useState(loadPreferences);
  const [localStats, setLocalStats] = useState(loadLocalStats);
  const [achievements, setAchievements] = useState(loadLocalAchievements);
  const [achievementToast, setAchievementToast] =
    useState<AchievementView | null>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const previousGame = useRef(game);
  const qaGameOverTapCount = useRef(0);
  const trackedGameStartSeed = useRef<string | null>(null);
  const unlockedAchievementIds = useRef(
    new Set(
      achievements
        .filter((achievement) => achievement.unlocked)
        .map((achievement) => achievement.id),
    ),
  );
  const highestRank = getHighestRank(game.tiles);
  const highestLevel = getLevel(highestRank);
  const targetLevel = getLevel(config.winRank);
  const visibleStats = useMemo(
    () => ({
      ...localStats,
      bestScore: Math.max(localStats.bestScore, game.bestScore),
      bestRank: Math.max(localStats.bestRank, game.bestRank),
    }),
    [game.bestRank, game.bestScore, localStats],
  );
  const statsBestLevel = getLevel(visibleStats.bestRank);
  const presentedStatus =
    qaHooksEnabled && qaForcedStatus ? qaForcedStatus : game.status;

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      setShowAppSplash(false);
    }, appSplashDurationMs);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    persistGame(game);
  }, [game]);

  useEffect(() => {
    persistPreferences(preferences);
  }, [preferences]);

  useEffect(() => subscribeLocalStats(setLocalStats), []);

  useEffect(
    () =>
      subscribeLocalAchievements((nextAchievements) => {
        const previousUnlockedIds = unlockedAchievementIds.current;
        const newlyUnlockedAchievement = nextAchievements.find(
          (achievement) =>
            achievement.unlocked && !previousUnlockedIds.has(achievement.id),
        );

        unlockedAchievementIds.current = new Set(
          nextAchievements
            .filter((achievement) => achievement.unlocked)
            .map((achievement) => achievement.id),
        );
        setAchievements(nextAchievements);

        if (newlyUnlockedAchievement) {
          setAchievementToast(newlyUnlockedAchievement);
        }
      }),
    [],
  );

  useEffect(() => {
    if (!achievementToast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setAchievementToast(null);
    }, 3400);

    return () => window.clearTimeout(timeoutId);
  }, [achievementToast]);

  useEffect(() => {
    const previousSeed = trackedGameStartSeed.current;
    const source =
      previousSeed === null
        ? game.moveIndex === 0
          ? "new_session"
          : "loaded_session"
        : "restart";

    if (previousSeed === game.seed) {
      return;
    }

    trackedGameStartSeed.current = game.seed;

    trackGameEvent(
      {
        name: "game_start",
        params: {
          source,
          seed: game.seed,
          board_size: game.boardSize,
          move_index: game.moveIndex,
          best_score: game.bestScore,
          best_rank: game.bestRank,
        },
      },
      { dedupeKey: `game_start:${game.seed}:${source}` },
    );
  }, [game.bestRank, game.bestScore, game.boardSize, game.moveIndex, game.seed]);

  useEffect(() => {
    function handleBeforeInstallPrompt(event: Event) {
      event.preventDefault();
      setInstallPrompt(event as InstallPromptEvent);
    }

    function handleInstalled() {
      setInstallPrompt(null);
      setIsStandalone(true);
    }

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  useEffect(() => {
    const previous = previousGame.current;
    const movedInSameRun =
      previous.seed === game.seed && game.moveIndex > previous.moveIndex;

    if (movedInSameRun) {
      const previousHighestRank = getHighestRank(previous.tiles);
      const level = getLevel(highestRank);
      const milestone = highestRank > previousHighestRank && Boolean(level.milestone);
      const merged = game.score > previous.score;
      const scoreDelta = game.score - previous.score;
      const feedback = { merged, milestone };

      if (game.lastMove) {
        trackGameEvent({
          name: "move",
          params: {
            direction: game.lastMove,
            move_index: game.moveIndex,
            score: game.score,
            score_delta: scoreDelta,
            highest_rank: highestRank,
            tile_count: game.tiles.length,
          },
        });

        if (merged) {
          trackGameEvent({
            name: "merge",
            params: {
              direction: game.lastMove,
              move_index: game.moveIndex,
              score: game.score,
              score_delta: scoreDelta,
              previous_highest_rank: previousHighestRank,
              highest_rank: highestRank,
            },
          });
        }
      }

      if (milestone) {
        trackGameEvent({
          name: "milestone",
          params: {
            rank: highestRank,
            label: level.label,
            score: game.score,
            move_index: game.moveIndex,
          },
        });
      }

      if (previous.status === "playing" && game.status !== "playing") {
        trackGameEvent({
          name: "game_over",
          params: {
            status: game.status,
            seed: game.seed,
            score: game.score,
            highest_rank: highestRank,
            move_index: game.moveIndex,
          },
        });
      }

      if (preferences.hapticsEnabled) {
        vibrateMove(feedback);
      }

      if (preferences.soundEnabled) {
        playMoveFeedback(feedback);
      }
    }

    previousGame.current = game;
  }, [game, highestRank, preferences.hapticsEnabled, preferences.soundEnabled]);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      const directionByKey: Partial<Record<string, Direction>> = {
        ArrowUp: "up",
        ArrowDown: "down",
        ArrowLeft: "left",
        ArrowRight: "right",
        w: "up",
        s: "down",
        a: "left",
        d: "right",
      };
      const direction = directionByKey[event.key];

      if (
        direction &&
        activeView === "game" &&
        !showOnboarding &&
        !showHelp &&
        !showSettings
      ) {
        event.preventDefault();
        dispatch({ type: "swipe", direction });
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeView, showHelp, showOnboarding, showSettings]);

  async function shareResult() {
    const text = `Hice ${game.score.toLocaleString("es-PE")} puntos y llegue a ${highestLevel.label} en gravitU.`;

    try {
      await sharePayload({
        title: "gravitU",
        text,
        url: window.location.href,
      });

      trackGameEvent({
        name: "share",
        params: {
          outcome: "completed",
          score: game.score,
          highest_rank: highestRank,
          highest_label: highestLevel.label,
          status: game.status,
          move_index: game.moveIndex,
        },
      });
    } catch {
      trackGameEvent({
        name: "share",
        params: {
          outcome: "failed",
          score: game.score,
          highest_rank: highestRank,
          highest_label: highestLevel.label,
          status: game.status,
          move_index: game.moveIndex,
        },
      });
    }
  }

  async function installApp() {
    if (!installPrompt) {
      return;
    }

    await installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
  }

  function startFirstRun() {
    markOnboardingSeen();
    setShowOnboarding(false);
  }

  function replayTutorial() {
    resetOnboardingSeen();
    setShowSettings(false);
    setShowHelp(false);
    setShowOnboarding(true);
  }

  function restartGame() {
    setQaForcedStatus(null);
    dispatch({ type: "restart" });
  }

  function continueAfterWin() {
    setQaForcedStatus(null);
    dispatch({ type: "continue_after_win" });
  }

  function updatePreferences(nextPreferences: UserPreferences) {
    if (nextPreferences.soundEnabled !== preferences.soundEnabled) {
      trackGameEvent({
        name: "settings_change",
        params: {
          setting: "soundEnabled",
          enabled: nextPreferences.soundEnabled,
          source: "settings_modal",
        },
      });
    }

    if (nextPreferences.hapticsEnabled !== preferences.hapticsEnabled) {
      trackGameEvent({
        name: "settings_change",
        params: {
          setting: "hapticsEnabled",
          enabled: nextPreferences.hapticsEnabled,
          source: "settings_modal",
        },
      });
    }

    setPreferences(nextPreferences);
  }

  function triggerQaGameOver() {
    if (!qaHooksEnabled) {
      return;
    }

    qaGameOverTapCount.current += 1;

    if (qaGameOverTapCount.current < 5) {
      return;
    }

    qaGameOverTapCount.current = 0;
    setActiveView("game");
    setShowHelp(false);
    setShowSettings(false);
    setShowOnboarding(false);
    setQaForcedStatus("lost");
  }

  return (
    <>
      <main className="app-shell" aria-hidden={showAppSplash ? "true" : undefined}>
      <header className="topbar">
        <div>
          <p className="eyebrow">Puzzle futbolero</p>
          <h1 onClick={triggerQaGameOver}>gravitU</h1>
        </div>
        <div className="topbar-actions">
          <button
            className="icon-button icon-button--soft"
            type="button"
            onClick={() => setShowSettings(true)}
            aria-label="Ajustes"
          >
            <Settings size={21} aria-hidden="true" />
          </button>
          <button
            className="icon-button icon-button--soft"
            type="button"
            onClick={() => setShowHelp(true)}
            aria-label="Como jugar"
          >
            <HelpCircle size={21} aria-hidden="true" />
          </button>
          <button
            className="icon-button"
            type="button"
            onClick={restartGame}
            aria-label="Reiniciar partida"
          >
            <RotateCcw size={21} aria-hidden="true" />
          </button>
        </div>
      </header>

      {!isStandalone && installPrompt ? (
        <button className="install-banner" type="button" onClick={installApp}>
          <Download size={18} aria-hidden="true" />
          Instalar app
        </button>
      ) : null}

      <section className="score-row" aria-label="Marcador">
        <div className="score-box">
          <span>Puntos</span>
          <strong>{game.score.toLocaleString("es-PE")}</strong>
        </div>
        <div className="score-box">
          <span>Récord</span>
          <strong>{game.bestScore.toLocaleString("es-PE")}</strong>
        </div>
        <div className="score-box score-box--accent">
          <span>Objetivo</span>
          <strong>{targetLevel.value}</strong>
        </div>
      </section>

      <section className="status-panel" aria-live="polite">
        <div>
          <span>Mejor ficha</span>
          <strong>{highestLevel.label}</strong>
        </div>
        <button className="ghost-button" type="button" onClick={shareResult}>
          <Share2 size={17} aria-hidden="true" />
          Compartir
        </button>
      </section>

      <nav className="view-tabs" aria-label="Vistas">
        <button
          className={activeView === "game" ? "is-active" : ""}
          type="button"
          onClick={() => setActiveView("game")}
        >
          <Grid2X2 size={18} aria-hidden="true" />
          Juego
        </button>
        <button
          className={activeView === "collection" ? "is-active" : ""}
          type="button"
          onClick={() => setActiveView("collection")}
        >
          <Trophy size={18} aria-hidden="true" />
          Album
        </button>
        <button
          className={activeView === "stats" ? "is-active" : ""}
          type="button"
          onClick={() => setActiveView("stats")}
        >
          <Activity size={18} aria-hidden="true" />
          Stats
        </button>
        <button
          className={activeView === "achievements" ? "is-active" : ""}
          type="button"
          onClick={() => setActiveView("achievements")}
        >
          <Award size={18} aria-hidden="true" />
          Logros
        </button>
      </nav>

      {activeView === "game" ? (
        <>
          <Board
            config={config}
            game={game}
            onPointerDown={(event) => {
              pointerStart.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={(event) => {
              if (!pointerStart.current) {
                return;
              }

              const direction = getDirection(
                event.clientX - pointerStart.current.x,
                event.clientY - pointerStart.current.y,
              );
              pointerStart.current = null;

              if (direction) {
                dispatch({ type: "swipe", direction });
              }
            }}
          />

          <section className="progress-strip" aria-label="Camino de progresión">
            {config.tileLevels.slice(0, config.winRank + 1).map((level) => (
              <span
                className={
                  level.rank <= game.bestRank
                    ? "progress-chip is-unlocked"
                    : "progress-chip"
                }
                key={level.key}
              >
                {level.shortLabel}
              </span>
            ))}
          </section>

          <p className="hint">
            Desliza para juntar fichas iguales. Alcanza {targetLevel.label}.
          </p>
        </>
      ) : activeView === "collection" ? (
        <CollectionScreen
          bestRank={game.bestRank}
          config={config}
          currentRank={highestRank}
        />
      ) : activeView === "stats" ? (
        <StatsScreen bestLevel={statsBestLevel} stats={visibleStats} />
      ) : (
        <AchievementsScreen achievements={achievements} />
      )}

      <GameOverModal
        status={presentedStatus}
        score={game.score}
        bestScore={game.bestScore}
        highestLevel={highestLevel}
        onContinue={continueAfterWin}
        onRestart={restartGame}
        onShare={shareResult}
      />

      {achievementToast ? (
        <AchievementToast
          achievement={achievementToast}
          onClose={() => setAchievementToast(null)}
        />
      ) : null}

      {showHelp ? (
        <HowToPlayModal
          config={config}
          targetLevel={targetLevel}
          onClose={() => setShowHelp(false)}
        />
      ) : null}

      {showSettings ? (
        <SettingsModal
          preferences={preferences}
          onChange={updatePreferences}
          onClose={() => setShowSettings(false)}
          onReplayTutorial={replayTutorial}
        />
      ) : null}

      {showOnboarding ? (
        <OnboardingOverlay
          config={config}
          targetLevel={targetLevel}
          onStart={startFirstRun}
        />
      ) : null}
      </main>

      {showAppSplash ? <AppSplash /> : null}
    </>
  );
}
