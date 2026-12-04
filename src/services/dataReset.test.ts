import { describe, expect, it } from "vitest";
import { clearLocalData, clearOfflineCaches, type EnumerableStorage } from "./dataReset";
import { loadPreferences, loadSavedGame, hasSeenOnboarding } from "../app/persistence";

function memoryStorage(initial: Record<string, string>) {
  const data = new Map(Object.entries(initial));
  const storage: EnumerableStorage & Pick<Storage, "getItem" | "setItem"> = {
    get length() {
      return data.size;
    },
    key: (index) => [...data.keys()][index] ?? null,
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => void data.set(key, value),
    removeItem: (key) => void data.delete(key),
  };
  return { data, storage };
}

const appKeys = {
  "gravity-crema-save-v1": '{"version":1,"game":{}}',
  "gravity-crema-onboarding-v1": "seen",
  "gravity-crema-onboarding-v2": "seen",
  "gravity-crema-onboarding-v3": "seen",
  "gravity-crema-preferences-v1": '{"language":"en","theme":"dark"}',
  "gravity-crema-local-stats-v1": "{}",
  "gravity-crema-local-achievements-v1": "{}",
};

describe("borrar mis datos", () => {
  it("deja cero claves gravity-crema-* y no toca las ajenas", () => {
    const { data, storage } = memoryStorage({ ...appKeys, "otra-app": "x" });

    const removed = clearLocalData(storage);

    expect(removed.sort()).toEqual(Object.keys(appKeys).sort());
    expect([...data.keys()].filter((key) => key.startsWith("gravity-crema-"))).toEqual([]);
    expect(data.get("otra-app")).toBe("x");
  });

  it("tras borrar, la app arranca limpia (sin partida, tutorial pendiente, preferencias por defecto)", () => {
    const { storage } = memoryStorage({ ...appKeys });
    clearLocalData(storage);

    expect(loadSavedGame(storage)).toBeNull();
    expect(hasSeenOnboarding(storage)).toBe(false);
    expect(loadPreferences(storage)).toEqual({
      soundEnabled: true,
      hapticsEnabled: true,
      language: "es",
      theme: "system",
    });
  });

  it("borra solo las cachés gravity-crema-* del service worker", async () => {
    const names = new Set(["gravity-crema-v2", "gravity-crema-v3", "otra-cache"]);
    const removed = await clearOfflineCaches({
      keys: async () => [...names],
      delete: async (name) => names.delete(name),
    });

    expect(removed).toEqual(["gravity-crema-v2", "gravity-crema-v3"]);
    expect([...names]).toEqual(["otra-cache"]);
  });
});
