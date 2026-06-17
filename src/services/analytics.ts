import type { UserPreferences } from "../app/persistence";
import type { Direction, GameStatus } from "../game/types";

type FinishedGameStatus = Exclude<GameStatus, "playing">;
type SettingName = keyof Pick<UserPreferences, "soundEnabled" | "hapticsEnabled">;

interface AnalyticsEventPayloads {
  game_start: {
    source: "new_session" | "loaded_session" | "restart";
    seed: string;
    board_size: number;
    move_index: number;
    best_score: number;
    best_rank: number;
  };
  move: {
    direction: Direction;
    move_index: number;
    score: number;
    score_delta: number;
    highest_rank: number;
    tile_count: number;
  };
  merge: {
    direction: Direction;
    move_index: number;
    score: number;
    score_delta: number;
    previous_highest_rank: number;
    highest_rank: number;
  };
  milestone: {
    rank: number;
    label: string;
    score: number;
    move_index: number;
  };
  game_over: {
    status: FinishedGameStatus;
    seed: string;
    score: number;
    highest_rank: number;
    move_index: number;
  };
  share: {
    outcome: "completed" | "failed";
    score: number;
    highest_rank: number;
    highest_label: string;
    status: GameStatus;
    move_index: number;
  };
  settings_change: {
    setting: SettingName;
    enabled: boolean;
    source: "settings_modal";
  };
}

export type AnalyticsEvent = {
  [Name in keyof AnalyticsEventPayloads]: {
    name: Name;
    params: AnalyticsEventPayloads[Name];
  };
}[keyof AnalyticsEventPayloads];

export type TrackedAnalyticsEvent = AnalyticsEvent & {
  sentAt: string;
};

type AnalyticsSink = (event: TrackedAnalyticsEvent) => void | Promise<void>;

interface TrackOptions {
  dedupeKey?: string;
}

const trackedDedupeKeys = new Set<string>();
let analyticsSink: AnalyticsSink | null = null;

export function setAnalyticsSink(sink: AnalyticsSink | null): void {
  analyticsSink = sink;
}

export function trackGameEvent(
  event: AnalyticsEvent,
  options: TrackOptions = {},
): void {
  if (options.dedupeKey) {
    if (trackedDedupeKeys.has(options.dedupeKey)) {
      return;
    }

    trackedDedupeKeys.add(options.dedupeKey);
  }

  const trackedEvent: TrackedAnalyticsEvent = {
    ...event,
    sentAt: new Date().toISOString(),
  };

  if (analyticsSink) {
    Promise.resolve(analyticsSink(trackedEvent)).catch(() => {
      // Analytics must never break gameplay.
    });
  }

  if (import.meta.env.DEV) {
    console.info("[analytics]", trackedEvent.name, trackedEvent.params);
  }
}
