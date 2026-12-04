import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

const brandFiles = [
  "public/favicon.svg",
  "public/icons/app-icon.svg",
  "public/icons/maskable-icon.svg",
  "src/ui/BrandMark.tsx",
  "src/ui/App.tsx",
];

describe("marca final (G5)", () => {
  it("no queda el monograma temporal ni texto en los SVG de marca", () => {
    for (const file of brandFiles) {
      const source = read(file);
      expect(source, file).not.toMatch(/>\s*gU\s*</);
      if (file.endsWith(".svg")) expect(source, file).not.toContain("<text");
    }
  });

  it("el maskable es a sangre y escala el símbolo dentro de la zona segura", () => {
    const maskable = read("public/icons/maskable-icon.svg");
    expect(maskable).toMatch(/<rect width="512" height="512" fill=/);
    const [, scaleText, cx, cy] =
      maskable.match(/scale\(([\d.]+)\) translate\(-(\d+) -(\d+)\)/) ?? [];
    const scale = Number(scaleText);
    expect(scale).toBeGreaterThan(0);
    // Puntos extremos del símbolo (sin traslado): esquinas de la base dorada y punta de la estela central.
    const extremes = [
      [84, 418],
      [428, 418],
      [256, 45],
    ];
    for (const [x, y] of extremes) {
      expect(Math.hypot((x - Number(cx)) * scale, (y - Number(cy)) * scale)).toBeLessThan(204);
    }
  });

  it("el service worker cambió de caché para soltar los iconos viejos", () => {
    expect(read("public/sw.js")).not.toMatch(/CACHE_NAME = "gravity-crema-v1"/);
  });

  it("el splash toma colores del tema", () => {
    const css = read("src/style.css");
    const darkStart = css.indexOf(':root[data-theme="dark"]');
    expect(css.slice(0, darkStart)).toContain("--splash-bg:");
    expect(css.slice(darkStart)).toContain("--splash-bg:");
    const splash = css.slice(css.indexOf(".app-splash {"), css.indexOf(".app-splash__mark {"));
    expect(splash).toContain("var(--splash-bg)");
  });
});
