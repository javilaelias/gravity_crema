import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../style.css", import.meta.url), "utf8");
const reduceStart = css.indexOf("@media (prefers-reduced-motion: reduce)");
const mainCss = css.slice(0, reduceStart);
const reduceCss = css.slice(reduceStart);

function declarations(source: string, property: "transition" | "animation"): string[] {
  const pattern = new RegExp(`(?<![-\\w])${property}:([^;]+);`, "g");
  return [...source.matchAll(pattern)].map((match) => match[1].trim());
}

function durationsMs(value: string): number[] {
  return [...value.matchAll(/(\d+(?:\.\d+)?)(ms|s)\b/g)].map(([, n, unit]) =>
    unit === "s" ? Number(n) * 1000 : Number(n),
  );
}

describe("movimiento (G4)", () => {
  it("toda transición dura menos de 300 ms", () => {
    const values = declarations(mainCss, "transition");
    expect(values.length).toBeGreaterThan(0);
    for (const value of values) {
      for (const ms of durationsMs(value)) {
        expect(ms, value).toBeLessThan(300);
      }
    }
  });

  it("toda animación finita dura menos de 300 ms; solo el loader es infinito", () => {
    const values = declarations(mainCss, "animation");
    const infinite = values.filter((value) => value.includes("infinite"));
    expect(infinite).toEqual([expect.stringContaining("splash-load")]);
    for (const value of values.filter((v) => !v.includes("infinite"))) {
      for (const ms of durationsMs(value)) {
        expect(ms, value).toBeLessThan(300);
      }
    }
  });

  it("modales y pestañas tienen transición; botones dan feedback al tocar", () => {
    expect(mainCss).toMatch(/\.modal-backdrop,\s*\.onboarding-backdrop\s*\{\s*animation: backdrop-in/);
    expect(mainCss).toMatch(/\.onboarding-panel\s*\{\s*animation: panel-in/);
    expect(mainCss).toMatch(/\.view-tabs button,\s*\.setting-segmented button\s*\{\s*transition:/);
    for (const selector of [".icon-button:active", ".button:active", ".view-tabs button:active"]) {
      expect(mainCss).toContain(selector);
    }
  });

  it("las fichas conservan su transición corta (el swipe no se anima de más)", () => {
    expect(mainCss).toMatch(/left 115ms ease-out,\s*top 115ms ease-out/);
  });

  it("reduce-motion corta transiciones, repeticiones, escala y el loader", () => {
    expect(reduceStart).toBeGreaterThan(0);
    expect(reduceCss).toContain("animation-duration: 1ms !important");
    expect(reduceCss).toContain("animation-iteration-count: 1 !important");
    expect(reduceCss).toContain("transition-duration: 1ms !important");
    expect(reduceCss).toMatch(/\.app-splash__loader i\s*\{[^}]*animation: none !important/);
    expect(reduceCss).toMatch(/:active\s*\{\s*transform: none;/);
    expect(reduceCss).toMatch(/\.achievement-toast\s*\{\s*animation-name: backdrop-in;/);
    expect(reduceCss).toMatch(/\.tile--fresh\s*\{\s*animation: none;/);
  });
});
