import { describe, expect, it } from "vitest";
import {
  loadPreferences,
  persistPreferences,
  type KeyValueStorage,
} from "./persistence";

const PREFERENCES_STORAGE_ID = "gravity-crema-preferences-v1";

function memoryStorage(initial: Record<string, string> = {}): KeyValueStorage {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
}

describe("preferencias", () => {
  it("con almacenamiento vacío el idioma es español (no depende del navegador)", () => {
    expect(loadPreferences(memoryStorage())).toEqual({
      soundEnabled: true,
      hapticsEnabled: true,
      language: "es",
      theme: "system",
    });
  });

  it("las preferencias antiguas sin `language` siguen cargando", () => {
    const storage = memoryStorage({
      [PREFERENCES_STORAGE_ID]: JSON.stringify({ soundEnabled: false, hapticsEnabled: true }),
    });
    expect(loadPreferences(storage)).toEqual({
      soundEnabled: false,
      hapticsEnabled: true,
      language: "es",
      theme: "system",
    });
  });

  it("un idioma corrupto o JSON inválido cae a español", () => {
    expect(
      loadPreferences(memoryStorage({ [PREFERENCES_STORAGE_ID]: JSON.stringify({ language: "fr" }) }))
        .language,
    ).toBe("es");
    expect(loadPreferences(memoryStorage({ [PREFERENCES_STORAGE_ID]: "{no-json" })).language).toBe("es");
    expect(loadPreferences(memoryStorage({ [PREFERENCES_STORAGE_ID]: "null" })).language).toBe("es");
  });

  it("persiste y recarga el inglés", () => {
    const storage = memoryStorage();
    persistPreferences(
      { soundEnabled: true, hapticsEnabled: false, language: "en", theme: "dark" },
      storage,
    );
    expect(loadPreferences(storage)).toEqual({
      soundEnabled: true,
      hapticsEnabled: false,
      language: "en",
      theme: "dark",
    });
  });

  it("devuelve una copia nueva de los defaults en cada carga", () => {
    const first = loadPreferences(memoryStorage());
    first.language = "en";
    first.soundEnabled = false;
    expect(loadPreferences(memoryStorage())).toEqual({
      soundEnabled: true,
      hapticsEnabled: true,
      language: "es",
      theme: "system",
    });
    expect(loadPreferences(memoryStorage({ [PREFERENCES_STORAGE_ID]: "{bad" }))).not.toBe(
      loadPreferences(memoryStorage({ [PREFERENCES_STORAGE_ID]: "{bad" })),
    );
  });

  it("el tema falta o está corrupto: cae a sistema; uno válido persiste", () => {
    const corrupt = memoryStorage({
      [PREFERENCES_STORAGE_ID]: JSON.stringify({ language: "en", theme: "sepia" }),
    });
    expect(loadPreferences(corrupt)).toMatchObject({ language: "en", theme: "system" });
    const storage = memoryStorage();
    persistPreferences({ ...loadPreferences(storage), theme: "light" }, storage);
    expect(loadPreferences(storage).theme).toBe("light");
  });
});
