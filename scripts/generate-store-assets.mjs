// Ficha de Play Store (G9): capturas 1080×1920 (ES/EN × claro/oscuro × 4 vistas), icono 512 y
// gráfico destacado 1024×500. Uso: `npm run build && npm run store:assets`. Salida en store/.
import { existsSync } from "node:fs";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";
import { chromium } from "playwright";
import { seedStorage } from "./lib/seed-storage.mjs";

const outputDir = "store";
const shotsDir = path.join(outputDir, "screenshots");
const iconSvg = path.join("public", "icons", "app-icon.svg");
const languages = ["es", "en"];
const themes = ["light", "dark"];
const views = [
  { name: "1-juego", testId: "tab-game" },
  { name: "2-album", testId: "tab-collection" },
  { name: "3-stats", testId: "tab-stats" },
  { name: "4-logros", testId: "tab-achievements" },
];
// Unas jugadas fijas para que el tablero de la captura no esté vacío.
const moves = ["ArrowDown", "ArrowLeft", "ArrowDown", "ArrowRight", "ArrowDown", "ArrowLeft", "ArrowDown", "ArrowRight"];

if (!existsSync("dist/index.html")) {
  console.error("Falta dist/: corre `npm run build` antes.");
  process.exit(1);
}
await mkdir(shotsDir, { recursive: true });

// Icono 512×512 (Play: PNG 32 bits).
await sharp(iconSvg).resize(512, 512).png().toFile(path.join(outputDir, "icon-512.png"));

// Gráfico destacado 1024×500 (Play: JPEG o PNG 24 bits, sin transparencia). Solo marca, sin texto
// traducible: el nombre gravitU no se traduce.
const art = await sharp(iconSvg).resize(360, 360).png().toBuffer();
const background = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="500">
  <rect width="1024" height="500" fill="#5b1020"/>
  <rect x="0" y="420" width="1024" height="80" fill="#72152b"/>
  <text x="470" y="275" font-family="Segoe UI, Arial, sans-serif" font-size="128" font-weight="800" fill="#fff8e8">gravitU</text>
  <rect x="476" y="315" width="420" height="14" rx="7" fill="#d7a642"/>
</svg>`);
await sharp(background)
  .composite([{ input: art, left: 70, top: 70 }])
  .flatten({ background: "#5b1020" })
  .removeAlpha()
  .png()
  .toFile(path.join(outputDir, "feature-graphic-1024x500.png"));

const { preview } = await import("vite");
const previewServer = await preview({ preview: { host: "127.0.0.1", port: 4174, strictPort: false, open: false } });
const baseUrl = previewServer.resolvedUrls.local[0];
let browser = null;
let total = 0;

try {
  browser = await chromium.launch();
  for (const language of languages) {
    for (const theme of themes) {
      const context = await browser.newContext({
        colorScheme: theme,
        deviceScaleFactor: 3,
        isMobile: true,
        hasTouch: true,
        reducedMotion: "reduce",
        viewport: { width: 360, height: 640 },
      });
      const page = await context.newPage();
      await page.goto(baseUrl, { waitUntil: "networkidle" });
      await page.evaluate(seedStorage, { language, theme, onboardingSeen: true });
      await page.reload({ waitUntil: "networkidle" });
      await page.locator(".app-splash").waitFor({ state: "detached", timeout: 10000 });
      await page.getByTestId("topbar").waitFor({ state: "visible", timeout: 10000 });
      for (const key of moves) {
        await page.keyboard.press(key);
        await page.waitForTimeout(120);
      }
      for (const view of views) {
        await page.getByTestId(view.testId).click();
        await page.waitForTimeout(200);
        const file = path.join(shotsDir, `${language}-${theme}-${view.name}.png`);
        await page.screenshot({ path: file });
        const { width, height } = await sharp(file).metadata();
        if (width !== 1080 || height !== 1920) throw new Error(`${file}: ${width}×${height}, se esperaba 1080×1920`);
        total += 1;
      }
      await context.close();
    }
  }
} finally {
  await browser?.close();
  await new Promise((resolve) => previewServer.httpServer.close(resolve));
}

console.log(`${total} capturas 1080×1920 en ${shotsDir}; icono y gráfico destacado en ${outputDir}`);
