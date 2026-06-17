import type { TrackedAnalyticsEvent } from "./analytics";

const LOCAL_STATS_KEY = "gravity-crema-local-stats-v1";
const STATS_UPDATED_EVENT = "gravity-crema:local-stats-updated";
const rememberedSeedLimit = 500;

export interface LocalPlayerStats {
  gamesPlayed: number;
  gamesFinished: number;
  wins: number;
  losses: number;
  shares: number;
  bestScore: number;
  bestRank: number;
  totalMoves: number;
  mergeMoves: number;
}

interface SavedLocalStats {
  version: 1;
  updatedAt: string;
  stats: LocalPlayerStats;
  countedGameSeeds: string[];
  finishedGameSeeds: string[];
}

function emptyStats(): LocalPlayerStats {
  return {
    gamesPlayed: 0,
    gamesFinished: 0,
    wins: 0,
    losses: 0,
    shares: 0,
    bestScore: 0,
    bestRank: 0,
    totalMoves: 0,
    mergeMoves: 0,
  };
}

function emptySave(): SavedLocalStats {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    stats: emptyStats(),
    countedGameSeeds: [],
    finishedGameSeeds: [],
  };
}

function hasBrowserStorage(): boolean {
  return typeof window !== "undefined" && Boolean(window.localStorage);
}

function toNonNegativeInteger(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) && value > 0
    ? Math.floor(value)
    : 0;
}

function sanitizeStats(stats: Partial<LocalPlayerStats> | undefined): LocalPlayerStats {
  return {
    gamesPlayed: toNonNegativeInteger(stats?.gamesPlayed),
    gamesFinished: toNonNegativeInteger(stats?.gamesFinished),
    wins: toNonNegativeInteger(stats?.wins),
    losses: toNonNegativeInteger(stats?.losses),
    shares: toNonNegativeInteger(stats?.shares),
    bestScore: toNonNegativeInteger(stats?.bestScore),
    bestRank: toNonNegativeInteger(stats?.bestRank),
    totalMoves: toNonNegativeInteger(stats?.totalMoves),
    mergeMoves: toNonNegativeInteger(stats?.mergeMoves),
  };
}

function sanitizeSeeds(seeds: unknown): string[] {
  return Array.isArray(seeds)
    ? seeds.filter((seed): seed is string => typeof seed === "string")
    : [];
}

function loadLocalStatsSave(): SavedLocalStats {
  if (!hasBrowserStorage()) {
    return emptySave();
  }

  const rawStats = window.localStorage.getItem(LOCAL_STATS_KEY);

  if (!rawStats) {
    return emptySave();
  }

  try {
    const save = JSON.parse(rawStats) as Partial<SavedLocalStats>;

    return {
      version: 1,
      updatedAt:
        typeof save.updatedAt === "string"
          ? save.updatedAt
          : new Date().toISOString(),
      stats: sanitizeStats(save.stats),
      countedGameSeeds: sanitizeSeeds(save.countedGameSeeds),
      finishedGameSeeds: sanitizeSeeds(save.finishedGameSeeds),
    };
  } catch {
    return emptySave();
  }
}

function rememberSeed(seeds: string[], seed: string): string[] {
  return [seed, ...seeds.filter((storedSeed) => storedSeed !== seed)].slice(
    0,
    rememberedSeedLimit,
  );
}

function persistLocalStatsSave(save: SavedLocalStats): void {
  if (!hasBrowserStorage()) {
    return;
  }

  window.localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(save));
}

function notifyLocalStatsUpdated(stats: LocalPlayerStats): void {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<LocalPlayerStats>(STATS_UPDATED_EVENT, { detail: stats }),
  );
}

export function loadLocalStats(): LocalPlayerStats {
  return loadLocalStatsSave().stats;
}

export function subscribeLocalStats(
  onStatsUpdated: (stats: LocalPlayerStats) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  function handleStatsUpdated(event: Event) {
    onStatsUpdated((event as CustomEvent<LocalPlayerStats>).detail);
  }

  window.addEventListener(STATS_UPDATED_EVENT, handleStatsUpdated);
  return () => window.removeEventListener(STATS_UPDATED_EVENT, handleStatsUpdated);
}

export function recordLocalStatsEvent(event: TrackedAnalyticsEvent): void {
  const save = loadLocalStatsSave();
  const stats = { ...save.stats };
  let countedGameSeeds = save.countedGameSeeds;
  let finishedGameSeeds = save.finishedGameSeeds;

  switch (event.name) {
    case "game_start": {
      stats.bestScore = Math.max(stats.bestScore, event.params.best_score);
      stats.bestRank = Math.max(stats.bestRank, event.params.best_rank);

      if (
        event.params.source !== "loaded_session" &&
        !countedGameSeeds.includes(event.params.seed)
      ) {
        stats.gamesPlayed += 1;
        countedGameSeeds = rememberSeed(countedGameSeeds, event.params.seed);
      }
      break;
    }

    case "move":
      stats.totalMoves += 1;
      stats.bestScore = Math.max(stats.bestScore, event.params.score);
      stats.bestRank = Math.max(stats.bestRank, event.params.highest_rank);
      break;

    case "merge":
      stats.mergeMoves += 1;
      stats.bestScore = Math.max(stats.bestScore, event.params.score);
      stats.bestRank = Math.max(stats.bestRank, event.params.highest_rank);
      break;

    case "milestone":
      stats.bestScore = Math.max(stats.bestScore, event.params.score);
      stats.bestRank = Math.max(stats.bestRank, event.params.rank);
      break;

    case "game_over":
      if (!finishedGameSeeds.includes(event.params.seed)) {
        stats.gamesFinished += 1;
        stats.bestScore = Math.max(stats.bestScore, event.params.score);
        stats.bestRank = Math.max(stats.bestRank, event.params.highest_rank);

        if (event.params.status === "won") {
          stats.wins += 1;
        } else {
          stats.losses += 1;
        }

        finishedGameSeeds = rememberSeed(finishedGameSeeds, event.params.seed);
      }
      break;

    case "share":
      if (event.params.outcome === "completed") {
        stats.shares += 1;
      }
      break;

    case "settings_change":
      break;
  }

  const nextSave: SavedLocalStats = {
    version: 1,
    updatedAt: event.sentAt,
    stats,
    countedGameSeeds,
    finishedGameSeeds,
  };

  persistLocalStatsSave(nextSave);
  notifyLocalStatsUpdated(stats);
}
