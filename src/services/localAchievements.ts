import type { TrackedAnalyticsEvent } from "./analytics";

const LOCAL_ACHIEVEMENTS_KEY = "gravity-crema-local-achievements-v1";
const ACHIEVEMENTS_UPDATED_EVENT = "gravity-crema:local-achievements-updated";
const rememberedSeedLimit = 500;

export type AchievementId =
  | "first_match"
  | "first_merge"
  | "rank_capitan"
  | "rank_campeon"
  | "rank_eterno"
  | "first_win"
  | "first_share"
  | "ten_matches";

export interface AchievementDefinition {
  id: AchievementId;
  title: string;
  description: string;
  target: number;
}

export interface AchievementView extends AchievementDefinition {
  progress: number;
  unlocked: boolean;
  unlockedAt?: string;
}

interface AchievementProgress {
  progress: number;
  unlockedAt?: string;
}

interface SavedLocalAchievements {
  version: 1;
  updatedAt: string;
  achievements: Partial<Record<AchievementId, AchievementProgress>>;
  countedGameSeeds: string[];
}

export const achievementDefinitions: AchievementDefinition[] = [
  {
    id: "first_match",
    title: "Primer pitazo",
    description: "Juega tu primera partida.",
    target: 1,
  },
  {
    id: "first_merge",
    title: "Primera fusion",
    description: "Junta dos fichas iguales por primera vez.",
    target: 1,
  },
  {
    id: "rank_capitan",
    title: "Cinta de capitan",
    description: "Alcanza la ficha Capitan.",
    target: 6,
  },
  {
    id: "rank_campeon",
    title: "Noche de copa",
    description: "Alcanza la ficha Campeon.",
    target: 8,
  },
  {
    id: "rank_eterno",
    title: "Gloria eterna",
    description: "Alcanza la ficha Eterno.",
    target: 10,
  },
  {
    id: "first_win",
    title: "Partido ganado",
    description: "Completa una partida llegando al objetivo.",
    target: 1,
  },
  {
    id: "first_share",
    title: "Voz de tribuna",
    description: "Comparte un resultado.",
    target: 1,
  },
  {
    id: "ten_matches",
    title: "Decima fecha",
    description: "Juega 10 partidas.",
    target: 10,
  },
];

function emptySave(): SavedLocalAchievements {
  return {
    version: 1,
    updatedAt: new Date().toISOString(),
    achievements: {},
    countedGameSeeds: [],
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

function sanitizeSeeds(seeds: unknown): string[] {
  return Array.isArray(seeds)
    ? seeds.filter((seed): seed is string => typeof seed === "string")
    : [];
}

function sanitizeAchievements(
  achievements: unknown,
): Partial<Record<AchievementId, AchievementProgress>> {
  if (!achievements || typeof achievements !== "object") {
    return {};
  }

  const rawAchievements = achievements as Partial<
    Record<AchievementId, Partial<AchievementProgress>>
  >;

  return achievementDefinitions.reduce<
    Partial<Record<AchievementId, AchievementProgress>>
  >((result, definition) => {
    const rawProgress = rawAchievements[definition.id];

    if (!rawProgress) {
      return result;
    }

    result[definition.id] = {
      progress: Math.min(
        toNonNegativeInteger(rawProgress.progress),
        definition.target,
      ),
      unlockedAt:
        typeof rawProgress.unlockedAt === "string"
          ? rawProgress.unlockedAt
          : undefined,
    };

    return result;
  }, {});
}

function loadLocalAchievementsSave(): SavedLocalAchievements {
  if (!hasBrowserStorage()) {
    return emptySave();
  }

  const rawAchievements = window.localStorage.getItem(LOCAL_ACHIEVEMENTS_KEY);

  if (!rawAchievements) {
    return emptySave();
  }

  try {
    const save = JSON.parse(rawAchievements) as Partial<SavedLocalAchievements>;

    return {
      version: 1,
      updatedAt:
        typeof save.updatedAt === "string"
          ? save.updatedAt
          : new Date().toISOString(),
      achievements: sanitizeAchievements(save.achievements),
      countedGameSeeds: sanitizeSeeds(save.countedGameSeeds),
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

function persistLocalAchievementsSave(save: SavedLocalAchievements): void {
  if (!hasBrowserStorage()) {
    return;
  }

  window.localStorage.setItem(LOCAL_ACHIEVEMENTS_KEY, JSON.stringify(save));
}

function toAchievementViews(
  achievements: Partial<Record<AchievementId, AchievementProgress>>,
): AchievementView[] {
  return achievementDefinitions.map((definition) => {
    const progress = achievements[definition.id];
    const currentProgress = Math.min(progress?.progress ?? 0, definition.target);

    return {
      ...definition,
      progress: currentProgress,
      unlocked: Boolean(progress?.unlockedAt) || currentProgress >= definition.target,
      unlockedAt: progress?.unlockedAt,
    };
  });
}

function notifyLocalAchievementsUpdated(achievements: AchievementView[]): void {
  if (typeof window === "undefined") {
    return;
  }

  window.dispatchEvent(
    new CustomEvent<AchievementView[]>(ACHIEVEMENTS_UPDATED_EVENT, {
      detail: achievements,
    }),
  );
}

function setAchievementProgress(
  achievements: Partial<Record<AchievementId, AchievementProgress>>,
  id: AchievementId,
  progress: number,
  sentAt: string,
): void {
  const definition = achievementDefinitions.find((achievement) => achievement.id === id);

  if (!definition) {
    return;
  }

  const current = achievements[id] ?? { progress: 0 };
  const nextProgress = Math.max(
    current.progress,
    Math.min(Math.floor(progress), definition.target),
  );

  achievements[id] = {
    progress: nextProgress,
    unlockedAt:
      current.unlockedAt ?? (nextProgress >= definition.target ? sentAt : undefined),
  };
}

function incrementAchievementProgress(
  achievements: Partial<Record<AchievementId, AchievementProgress>>,
  id: AchievementId,
  amount: number,
  sentAt: string,
): void {
  const current = achievements[id] ?? { progress: 0 };
  setAchievementProgress(achievements, id, current.progress + amount, sentAt);
}

function applyHighestRank(
  achievements: Partial<Record<AchievementId, AchievementProgress>>,
  rank: number,
  sentAt: string,
): void {
  setAchievementProgress(achievements, "rank_capitan", rank, sentAt);
  setAchievementProgress(achievements, "rank_campeon", rank, sentAt);
  setAchievementProgress(achievements, "rank_eterno", rank, sentAt);
}

export function loadLocalAchievements(): AchievementView[] {
  return toAchievementViews(loadLocalAchievementsSave().achievements);
}

export function subscribeLocalAchievements(
  onAchievementsUpdated: (achievements: AchievementView[]) => void,
): () => void {
  if (typeof window === "undefined") {
    return () => undefined;
  }

  function handleAchievementsUpdated(event: Event) {
    onAchievementsUpdated((event as CustomEvent<AchievementView[]>).detail);
  }

  window.addEventListener(ACHIEVEMENTS_UPDATED_EVENT, handleAchievementsUpdated);
  return () =>
    window.removeEventListener(ACHIEVEMENTS_UPDATED_EVENT, handleAchievementsUpdated);
}

export function recordLocalAchievementsEvent(event: TrackedAnalyticsEvent): void {
  const save = loadLocalAchievementsSave();
  const achievements = { ...save.achievements };
  let countedGameSeeds = save.countedGameSeeds;

  switch (event.name) {
    case "game_start":
      applyHighestRank(achievements, event.params.best_rank, event.sentAt);

      if (
        event.params.source !== "loaded_session" &&
        !countedGameSeeds.includes(event.params.seed)
      ) {
        setAchievementProgress(achievements, "first_match", 1, event.sentAt);
        incrementAchievementProgress(achievements, "ten_matches", 1, event.sentAt);
        countedGameSeeds = rememberSeed(countedGameSeeds, event.params.seed);
      }
      break;

    case "move":
      applyHighestRank(achievements, event.params.highest_rank, event.sentAt);
      break;

    case "merge":
      setAchievementProgress(achievements, "first_merge", 1, event.sentAt);
      applyHighestRank(achievements, event.params.highest_rank, event.sentAt);
      break;

    case "milestone":
      applyHighestRank(achievements, event.params.rank, event.sentAt);
      break;

    case "game_over":
      applyHighestRank(achievements, event.params.highest_rank, event.sentAt);

      if (event.params.status === "won") {
        setAchievementProgress(achievements, "first_win", 1, event.sentAt);
      }
      break;

    case "share":
      if (event.params.outcome === "completed") {
        setAchievementProgress(achievements, "first_share", 1, event.sentAt);
      }
      break;

    case "settings_change":
      break;
  }

  const nextSave: SavedLocalAchievements = {
    version: 1,
    updatedAt: event.sentAt,
    achievements,
    countedGameSeeds,
  };

  persistLocalAchievementsSave(nextSave);
  notifyLocalAchievementsUpdated(toAchievementViews(achievements));
}
