import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import config from "../content/onceCremaSafe.json";
import {
  applyTheme,
  isThemePreference,
  nextThemePreference,
  resolveTheme,
  themeChromeColors,
  type ResolvedTheme,
  type ThemeDocument,
} from "./index";

const css = readFileSync(new URL("../style.css", import.meta.url), "utf8");
const indexHtml = readFileSync(new URL("../../index.html", import.meta.url), "utf8");

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  expect(start, selector).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("\n}", start));
}

function tokens(theme: ResolvedTheme): Map<string, string> {
  const result = new Map<string, string>();
  const blocks = theme === "light" ? [block(":root")] : [block(":root"), block(':root[data-theme="dark"]')];
  for (const text of blocks) {
    for (const match of text.matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6});/gi)) {
      result.set(match[1], match[2]);
    }
  }
  return result;
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((index) => {
    const value = parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/** Ratio de contraste WCAG 2.x. */
function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

describe("preferencia de tema", () => {
  it("sistema sigue a prefers-color-scheme; claro/oscuro prevalecen", () => {
    expect(resolveTheme("system", true)).toBe("dark");
    expect(resolveTheme("system", false)).toBe("light");
    expect(resolveTheme("light", true)).toBe("light");
    expect(resolveTheme("dark", false)).toBe("dark");
  });

  it("el toggle cicla Sistema → Claro → Oscuro → Sistema", () => {
    expect(nextThemePreference("system")).toBe("light");
    expect(nextThemePreference("light")).toBe("dark");
    expect(nextThemePreference("dark")).toBe("system");
  });

  it("valida valores desconocidos", () => {
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("sepia")).toBe(false);
    expect(isThemePreference(undefined)).toBe(false);
  });

  it("applyTheme pone data-theme, color-scheme y theme-color", () => {
    const meta = { content: "", setAttribute(_: string, value: string) { this.content = value; } };
    const doc: ThemeDocument = {
      documentElement: { dataset: {}, style: { colorScheme: "" } },
      querySelector: () => meta,
    };
    applyTheme("dark", doc);
    expect(doc.documentElement.dataset.theme).toBe("dark");
    expect(doc.documentElement.style.colorScheme).toBe("dark");
    expect(meta.content).toBe(themeChromeColors.dark);
  });

  it("el script anti-parpadeo de index.html usa la misma clave y colores", () => {
    expect(indexHtml).toContain('"gravity-crema-preferences-v1"');
    expect(indexHtml).toContain("(prefers-color-scheme: dark)");
    expect(indexHtml).toContain(themeChromeColors.dark);
    expect(indexHtml).toContain(themeChromeColors.light);
    expect(indexHtml.indexOf("data-theme")).toBeLessThan(indexHtml.indexOf("/src/main.tsx"));
  });
});

describe.each<ResolvedTheme>(["light", "dark"])("contraste AA en tema %s", (theme) => {
  const values = tokens(theme);

  it("--page-bg coincide con el color de la barra del sistema", () => {
    expect(values.get("--page-bg")).toBe(themeChromeColors[theme]);
  });

  it.each(config.tileLevels.map((level) => level.key))("ficha %s ≥ 4.5:1", (key) => {
    const bg = values.get(`--tile-${key}-bg`);
    const fg = values.get(`--tile-${key}-fg`);
    expect(bg && fg, key).toBeTruthy();
    expect(contrast(bg!, fg!)).toBeGreaterThanOrEqual(4.5);
  });

  it.each(["--ink", "--muted", "--heading"])("texto %s sobre la página ≥ 4.5:1", (token) => {
    expect(contrast(values.get(token)!, values.get("--page-bg")!)).toBeGreaterThanOrEqual(4.5);
  });

  it("cada ficha tiene su regla data-tile", () => {
    for (const level of config.tileLevels) {
      expect(css).toContain(`[data-tile="${level.key}"] {\n  --tile-bg: var(--tile-${level.key}-bg);`);
    }
  });
});

describe("fichas casi negras en oscuro", () => {
  it("eterno y gloria-maxima llevan anillo dorado ≥ 3:1 contra tablero y ficha", () => {
    const dark = tokens("dark");
    const ring = dark.get("--tile-ring")!;
    expect(css).toMatch(/\[data-theme="dark"\] \[data-tile="eterno"\],\s*\[data-theme="dark"\] \[data-tile="gloria-maxima"\] \{\s*outline: 2px solid var\(--tile-ring\)/);
    expect(contrast(ring, dark.get("--burgundy")!)).toBeGreaterThanOrEqual(3);
    expect(contrast(ring, dark.get("--tile-eterno-bg")!)).toBeGreaterThanOrEqual(3);
    expect(contrast(ring, dark.get("--tile-gloria-maxima-bg")!)).toBeGreaterThanOrEqual(3);
  });
});
