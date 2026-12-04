import type { GameState } from "../game/types";
import { defaultLanguage, isLanguage, type Language } from "../i18n";
import { defaultThemePreference, isThemePreference, type ThemePreference } from "../theme";

const SAVE_KEY = "gravity-crema-save-v1";
const ONBOARDING_KEY = "gravity-crema-onboarding-v3";
const PREFERENCES_KEY = "gravity-crema-preferences-v1";

/** Subconjunto de `Storage` que usa la app; inyectable para tests (entorno node). */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function browserStorage(): KeyValueStorage {
  return window.localStorage;
}

interface SavedGame {
  version: 1;
  updatedAt: string;
  game: GameState;
}

export interface UserPreferences {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  language: Language;
  theme: ThemePreference;
}

const defaultPreferences: Readonly<UserPreferences> = Object.freeze({
  soundEnabled: true,
  hapticsEnabled: true,
  language: defaultLanguage,
  theme: defaultThemePreference,
});

export function getDefaultPreferences(): UserPreferences {
  return { ...defaultPreferences };
}

export function loadSavedGame(
  storage: KeyValueStorage = browserStorage(),
): GameState | null {
  const rawSave = storage.getItem(SAVE_KEY);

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

export function persistGame(
  game: GameState,
  storage: KeyValueStorage = browserStorage(),
): void {
  const save: SavedGame = {
    version: 1,
    updatedAt: new Date().toISOString(),
    game,
  };

  storage.setItem(SAVE_KEY, JSON.stringify(save));
}

export function hasSeenOnboarding(storage: KeyValueStorage = browserStorage()): boolean {
  return storage.getItem(ONBOARDING_KEY) === "seen";
}

export function markOnboardingSeen(storage: KeyValueStorage = browserStorage()): void {
  storage.setItem(ONBOARDING_KEY, "seen");
}

export function resetOnboardingSeen(storage: KeyValueStorage = browserStorage()): void {
  storage.removeItem(ONBOARDING_KEY);
}

export function loadPreferences(
  storage: KeyValueStorage = browserStorage(),
): UserPreferences {
  const rawPreferences = storage.getItem(PREFERENCES_KEY);

  if (!rawPreferences) {
    return getDefaultPreferences();
  }

  try {
    const parsed: unknown = JSON.parse(rawPreferences);

    if (!parsed || typeof parsed !== "object") {
      return getDefaultPreferences();
    }

    const preferences = parsed as Partial<Record<keyof UserPreferences, unknown>>;

    return {
      soundEnabled:
        typeof preferences.soundEnabled === "boolean"
          ? preferences.soundEnabled
          : defaultPreferences.soundEnabled,
      hapticsEnabled:
        typeof preferences.hapticsEnabled === "boolean"
          ? preferences.hapticsEnabled
          : defaultPreferences.hapticsEnabled,
      language: isLanguage(preferences.language)
        ? preferences.language
        : defaultPreferences.language,
      theme: isThemePreference(preferences.theme)
        ? preferences.theme
        : defaultPreferences.theme,
    };
  } catch {
    return getDefaultPreferences();
  }
}

export function persistPreferences(
  preferences: UserPreferences,
  storage: KeyValueStorage = browserStorage(),
): void {
  storage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
}
