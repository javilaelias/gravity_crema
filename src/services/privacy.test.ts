import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = fileURLToPath(new URL("../../", import.meta.url));
const read = (path: string) => readFileSync(join(root, path), "utf8");

function sourceFiles(dir: string): string[] {
  return readdirSync(join(root, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (statSync(join(root, path)).isDirectory()) return sourceFiles(path);
    return /\.tsx?$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

const code = sourceFiles("src").map((path) => ({ path, source: read(path) }));
const policies = { md: read("docs/PRIVACY.md"), html: read("public/privacy.html") };
const storageKeyPattern = /gravity-crema-[a-z0-9-]+-v\d+/g;
const keysIn = (text: string) => new Set(text.match(storageKeyPattern) ?? []);

describe("política de privacidad (G6) coincide con el código", () => {
  it("lista exactamente las claves de localStorage que usa el código (sin omitidas ni fantasma)", () => {
    const codeKeys = new Set(code.flatMap(({ source }) => [...keysIn(source)]));
    expect(codeKeys.size).toBeGreaterThan(0);
    for (const [name, text] of Object.entries(policies)) {
      expect([...keysIn(text)].sort(), name).toEqual([...codeKeys].sort());
    }
  });

  it("el código no hace peticiones de red", () => {
    for (const { path, source } of code) {
      expect(source, path).not.toMatch(/\bfetch\(|XMLHttpRequest|sendBeacon|WebSocket|EventSource/);
    }
  });

  it("nombra cada plugin nativo de package.json", () => {
    const deps = Object.keys(JSON.parse(read("package.json")).dependencies as Record<string, string>);
    const plugins = deps.filter((dep) => dep.startsWith("@capacitor/") && !/\/(core|android)$/.test(dep));
    const named: Record<string, [string, string]> = {
      "@capacitor/haptics": ["vibración", "vibration"],
      "@capacitor/share": ["compartir", "share"],
      "@capacitor/splash-screen": ["pantalla de inicio", "splash screen"],
      "@capacitor/status-bar": ["barra de estado", "status bar"],
    };
    for (const plugin of plugins) {
      expect(named[plugin], `${plugin} sin describir en la política`).toBeDefined();
      for (const text of Object.values(policies)) {
        for (const word of named[plugin]) expect(text.toLowerCase()).toContain(word);
      }
    }
  });

  it("es BORRADOR en ES/EN, con contacto pendiente y aviso de AdMob/Firebase", () => {
    for (const text of Object.values(policies)) {
      expect(text).toContain("BORRADOR");
      expect(text).toContain("DRAFT");
      expect(text).toContain("CONTACTO_PENDIENTE");
      expect(text).toContain("AdMob");
      expect(text).toContain("Firebase");
    }
  });

  it("privacy.html usa el mismo anti-parpadeo de tema que index.html", () => {
    const script = (html: string) => html.match(/<script>[\s\S]*?<\/script>/)?.[0];
    expect(script(read("index.html"))).toBeTruthy();
    expect(script(policies.html)).toBe(script(read("index.html")));
    expect(policies.html).toContain(':root[data-theme="dark"]');
  });
});

describe("service worker (G6)", () => {
  const sw = read("public/sw.js");

  it("precachea privacy.html con una caché nueva", () => {
    expect(sw).toContain('"/privacy.html"');
    expect(sw).toMatch(/CACHE_NAME = "gravity-crema-v3"/);
  });

  it("solo guarda como shell la navegación a / o /index.html", () => {
    expect(sw).toMatch(/pathname === "\/" \|\| requestUrl\.pathname === "\/index\.html"/);
    expect(sw).not.toMatch(/cache\.put\("\/index\.html"/);
  });
});
