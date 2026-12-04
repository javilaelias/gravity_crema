import { describe, expect, it } from "vitest";
import { en } from "./en";
import { es } from "./es";
import { defaultLanguage, isLanguage, localeFor, translate } from "./index";

function placeholders(text: string): string[] {
  return [...text.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();
}

describe("i18n", () => {
  it("ES y EN tienen exactamente las mismas claves", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(es).sort());
  });

  it("ES y EN usan los mismos placeholders por clave", () => {
    for (const key of Object.keys(es) as Array<keyof typeof es>) {
      expect(placeholders(en[key]), key).toEqual(placeholders(es[key]));
    }
  });

  it("ninguna traducción está vacía", () => {
    for (const text of [...Object.values(es), ...Object.values(en)]) {
      expect(text.trim().length).toBeGreaterThan(0);
    }
  });

  it("interpola parámetros y deja intactos los que faltan", () => {
    expect(translate("es", "app.hint", { target: "Gloria" })).toBe(
      "Desliza para juntar fichas iguales. Alcanza Gloria.",
    );
    expect(translate("en", "tutorial.level", { n: 2 })).toBe("Level 2");
    expect(translate("en", "app.hint")).toContain("{target}");
    expect(translate("en", "app.hint", {})).toContain("{target}");
  });

  it("el idioma por defecto es español y gravitU no se traduce", () => {
    expect(defaultLanguage).toBe("es");
    expect(translate("en", "onboarding.title")).toContain("gravitU");
    expect(isLanguage("fr")).toBe(false);
    expect(isLanguage("en")).toBe(true);
    expect(localeFor("en")).toBe("en-US");
    expect(localeFor("es")).toBe("es-PE");
  });
});
