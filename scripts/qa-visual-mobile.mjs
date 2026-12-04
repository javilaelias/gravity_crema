// QA visual móvil (G8): idioma × tema × ancho × vistas, con detector de desbordes de texto.
// Uso: `npm run build && npm run qa:visual:mobile` (levanta `vite preview` sobre dist/ y lo cierra)
//   o `npm run qa:visual:mobile -- http://127.0.0.1:5173` contra un servidor ya levantado.
// Sale con código 1 si encuentra algún desborde. Capturas en qa/mobile-visual (ignorado por git).
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const outputDir = "qa/mobile-visual";
const languages = ["es", "en"];
const themes = ["light", "dark"];
const viewports = [
  { name: "360", width: 360, height: 780 },
  { name: "412", width: 412, height: 892 },
];
const views = [
  { name: "juego", testId: "tab-game" },
  { name: "album", testId: "tab-collection" },
  { name: "stats", testId: "tab-stats" },
  { name: "logros", testId: "tab-achievements" },
];

let previewServer = null;
let baseUrl = process.argv[2];

if (!baseUrl) {
  if (!existsSync("dist/index.html")) {
    console.error("Falta dist/: corre `npm run build` o pasa la URL de un servidor.");
    process.exit(1);
  }
  const { preview } = await import("vite");
  previewServer = await preview({ preview: { host: "127.0.0.1", port: 4173, strictPort: false, open: false } });
  baseUrl = previewServer.resolvedUrls.local[0];
}

function seedStorage({ language, theme, onboardingSeen }) {
  window.localStorage.clear();
  window.localStorage.setItem(
    "gravity-crema-preferences-v1",
    JSON.stringify({ soundEnabled: true, hapticsEnabled: true, language, theme }),
  );
  if (onboardingSeen) {
    window.localStorage.setItem("gravity-crema-onboarding-v3", "seen");
  }
  const now = new Date().toISOString();
  window.localStorage.setItem(
    "gravity-crema-local-stats-v1",
    JSON.stringify({
      version: 1,
      updatedAt: now,
      stats: {
        gamesPlayed: 12,
        gamesFinished: 8,
        wins: 2,
        losses: 6,
        shares: 3,
        bestScore: 2480,
        bestRank: 8,
        totalMoves: 382,
        mergeMoves: 127,
      },
      countedGameSeeds: [],
      finishedGameSeeds: [],
    }),
  );
  window.localStorage.setItem(
    "gravity-crema-local-achievements-v1",
    JSON.stringify({
      version: 1,
      updatedAt: now,
      achievements: {
        first_match: { progress: 1, unlockedAt: now },
        first_merge: { progress: 1, unlockedAt: now },
        rank_capitan: { progress: 6, unlockedAt: now },
        rank_campeon: { progress: 8, unlockedAt: now },
        rank_eterno: { progress: 8 },
        first_win: { progress: 1, unlockedAt: now },
        first_share: { progress: 1, unlockedAt: now },
        ten_matches: { progress: 10, unlockedAt: now },
      },
      countedGameSeeds: [],
    }),
  );
}

// Corre en la página: devuelve los desbordes visibles.
function findOverflows() {
  const viewportWidth = document.documentElement.clientWidth;
  const issues = [];
  const describe = (element) => {
    const id = element.getAttribute("data-testid");
    const cls = typeof element.className === "string" ? element.className.trim().split(/\s+/)[0] : "";
    const text = (element.textContent ?? "").trim().replace(/\s+/g, " ").slice(0, 40);
    return `${element.tagName.toLowerCase()}${id ? `[data-testid=${id}]` : ""}${cls ? `.${cls}` : ""} "${text}"`;
  };

  if (document.documentElement.scrollWidth > viewportWidth + 1) {
    issues.push(`página: scrollWidth ${document.documentElement.scrollWidth} > ${viewportWidth}`);
  }

  for (const element of document.body.querySelectorAll("*")) {
    const ownText = [...element.childNodes].some(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== "",
    );
    if (!ownText) continue;
    const style = getComputedStyle(element);
    if (style.visibility === "hidden" || style.display === "none" || (style.position === "fixed" && style.opacity === "0")) {
      continue;
    }
    const rect = element.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) continue; // sr-only y ocultos

    // Texto que no cabe en su propia caja (bloques; los inline tienen clientWidth 0).
    if (element.clientWidth > 0 && element.scrollWidth > element.clientWidth + 1) {
      issues.push(`texto recortado: ${describe(element)} (${element.scrollWidth} > ${element.clientWidth})`);
      continue;
    }

    // Texto que sale de un ancestro que recorta, o del viewport. Dentro de un carrusel con
    // scroll horizontal (overflow-x auto/scroll) salir de pantalla es lo esperado.
    let insideScroller = false;
    for (let ancestor = element.parentElement; ancestor && ancestor !== document.body; ancestor = ancestor.parentElement) {
      const overflowX = getComputedStyle(ancestor).overflowX;
      if (overflowX === "visible") continue;
      if (overflowX === "auto" || overflowX === "scroll") {
        insideScroller = true;
        break;
      }
      const box = ancestor.getBoundingClientRect();
      if (rect.right > box.right + 1 || rect.left < box.left - 1) {
        issues.push(`recortado por ${describe(ancestor)}: ${describe(element)}`);
      }
      break;
    }
    if (!insideScroller && (rect.right > viewportWidth + 1 || rect.left < -1)) {
      issues.push(`fuera de pantalla: ${describe(element)} (${Math.round(rect.left)}–${Math.round(rect.right)})`);
    }
  }
  return issues;
}

await mkdir(outputDir, { recursive: true });
let browser = null;
let total = 0;
let failures = 0;

try {
  browser = await chromium.launch();

  for (const language of languages) {
    for (const theme of themes) {
      for (const viewport of viewports) {
        const prefix = `${language}-${theme}-${viewport.name}`;
        const context = await browser.newContext({
          colorScheme: theme,
          deviceScaleFactor: 1,
          isMobile: true,
          hasTouch: true,
          reducedMotion: "reduce",
          viewport: { width: viewport.width, height: viewport.height },
        });
        const page = await context.newPage();
        const report = async (viewName) => {
          const issues = await page.evaluate(findOverflows);
          const htmlLang = await page.evaluate(() => document.documentElement.lang);
          const htmlTheme = await page.evaluate(() => document.documentElement.dataset.theme);
          if (htmlLang !== language || htmlTheme !== theme) {
            issues.push(`preferencia no aplicada: lang=${htmlLang} theme=${htmlTheme}`);
          }
          await page.screenshot({ fullPage: true, path: `${outputDir}/${prefix}-${viewName}.png` });
          total += 1;
          failures += issues.length;
          console.log(`[${prefix}-${viewName}] ${issues.length === 0 ? "ok" : `${issues.length} desborde(s)`}`);
          for (const issue of issues) console.log(`    ${issue}`);
        };

        // Onboarding (primera visita).
        await page.goto(baseUrl, { waitUntil: "networkidle" });
        await page.evaluate(seedStorage, { language, theme, onboardingSeen: false });
        await page.reload({ waitUntil: "networkidle" });
        await page.locator(".app-splash").waitFor({ state: "detached", timeout: 10000 });
        const onboarding = page.locator(".onboarding-backdrop");
        if (await onboarding.isVisible({ timeout: 5000 }).catch(() => false)) {
          await report("onboarding");
        } else {
          failures += 1;
          console.log(`[${prefix}-onboarding] no apareció el tutorial en la primera visita`);
        }

        // Vistas con el tutorial ya visto.
        await page.evaluate(seedStorage, { language, theme, onboardingSeen: true });
        await page.reload({ waitUntil: "networkidle" });
        await page.locator(".app-splash").waitFor({ state: "detached", timeout: 10000 });
        await page.getByTestId("topbar").waitFor({ state: "visible", timeout: 10000 });
        await page.waitForTimeout(400);
        for (const view of views) {
          await page.getByTestId(view.testId).click();
          await page.waitForTimeout(150);
          await report(view.name);
        }

        await context.close();
      }
    }
  }
} finally {
  await browser?.close();
  if (previewServer) {
    await new Promise((resolve) => previewServer.httpServer.close(resolve));
  }
}

console.log(`\n${total} capturas en ${outputDir}; desbordes: ${failures}`);
process.exitCode = failures === 0 ? 0 : 1;
