import type { GameState } from "../game/types";

const SAVE_KEY = "gravity-crema-save-v1";
const ONBOARDING_KEY = "gravity-crema-onboarding-v3";
const PREFERENCES_KEY = "gravity-crema-preferences-v1";

interface SavedGame {
  version: 1;
  updatedAt: string;
  game: GameState;
}

export interface UserPreferences {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
}

const defaultPreferences: UserPreferences = {
  soundEnabled: true,
  hapticsEnabled: true,
};

export function loadSavedGame(): GameState | null {
  const rawSave = window.localStorage.getItem(SAVE_KEY);

  if (!rawSave) {
    return null;
  }

  try {
    const save = JSON.parse(rawSave) as SavedGame;
    return save.version === 1 ? save.game : null;
  } catch {
    return null;
  }
}

export function persistGame(game: GameState): void {
  const save: SavedGame = {
    version: 1,
    updatedAt: new Date().toISOString(),
    game,
  };

  window.localStorage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function hasSeenOnboarding(): boolean {
  return window.localStorage.getItem(ONBOARDING_KEY) === "seen";
}

export function markOnboardingSeen(): void {
  window.localStorage.setItem(ONBOARDING_KEY, "seen");
}

export function resetOnboardingSeen(): void {
  window.localStorage.removeItem(ONBOARDING_KEY);
}

export function loadPreferences(): UserPreferences {
  const rawPreferences = window.localStorage.getItem(PREFERENCES_KEY);

  if (!rawPreferences) {
    return defaultPreferences;
  }

  try {
    const preferences = JSON.parse(rawPreferences) as Partial<UserPreferences>;

    return {
      soundEnabled:
        typeof preferences.soundEnabled === "boolean"
          ? preferences.soundEnabled
          : defaultPreferences.soundEnabled,
      hapticsEnabled:
        typeof preferences.hapticsEnabled === "boolean"
          ? preferences.hapticsEnabled
          : defaultPreferences.hapticsEnabled,
    };
  } catch {
    return defaultPreferences;
  }
}

export function persistPreferences(preferences: UserPreferences): void {
  window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}
