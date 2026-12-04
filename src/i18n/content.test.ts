import { describe, expect, it } from "vitest";
import config from "../content/onceCremaSafe.json";
import { achievementDefinitions } from "../services/localAchievements";
import {
  achievementDescription,
  achievementMessageKey,
  achievementTitle,
  tileLabel,
  tileMessageKey,
  tileShortLabel,
} from "./content";
import { en } from "./en";
import { es } from "./es";
import { createTranslator } from "./index";

describe("textos de contenido", () => {
  it("cada ficha del JSON tiene label, short y description en ES y EN", () => {
    for (const level of config.tileLevels) {
      for (const field of ["label", "short", "description"] as const) {
        const key = tileMessageKey(level.key, field);
        expect(es[key], key).toBeTruthy();
        expect(en[key], key).toBeTruthy();
      }
    }
  });

  it("ES conserva los nombres del JSON", () => {
    const t = createTranslator("es");
    for (const level of config.tileLevels) {
      expect(tileLabel(t, level)).toBe(level.label);
      expect(tileShortLabel(t, level)).toBe(level.shortLabel);
    }
  });

  it("EN no repite el español en las fichas", () => {
    const t = createTranslator("en");
    expect(tileLabel(t, { key: "hincha" })).toBe("Fan");
    expect(tileLabel(t, { key: "gloria-maxima" })).toBe("Ultimate Glory");
    expect(tileShortLabel(t, { key: "campeon" })).toBe("Champ");
  });

  it("cada logro tiene título y descripción en ES y EN", () => {
    for (const { id } of achievementDefinitions) {
      for (const field of ["title", "description"] as const) {
        const key = achievementMessageKey(id, field);
        expect(es[key], key).toBeTruthy();
        expect(en[key], key).toBeTruthy();
      }
    }
    expect(achievementTitle(createTranslator("en"), "first_share")).toBe("Voice of the stands");
    expect(achievementDescription(createTranslator("es"), "ten_matches")).toBe(
      "Juega 10 partidas.",
    );
  });
});
