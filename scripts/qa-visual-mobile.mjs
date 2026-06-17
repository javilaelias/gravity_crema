import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:5173";
const outputDir = "qa/mobile-visual";
const viewports = [
  { name: "360", width: 360, height: 780 },
  { name: "412", width: 412, height: 892 },
];
const views = [
  { name: "juego", label: "Juego" },
  { name: "album", label: "Album" },
  { name: "stats", label: "Stats" },
  { name: "logros", label: "Logros" },
];

await mkdir(outputDir, { recursive: true });

const browser = await chromium.launch();

for (const viewport of viewports) {
  const context = await browser.newContext({
    deviceScaleFactor: 1,
    isMobile: true,
    viewport: {
      width: viewport.width,
      height: viewport.height,
    },
  });
  const page = await context.newPage();

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate(() => {
    window.localStorage.setItem("gravity-crema-onboarding-v1", "seen");
    window.localStorage.setItem(
      "gravity-crema-local-stats-v1",
      JSON.stringify({
        version: 1,
        updatedAt: new Date().toISOString(),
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
        updatedAt: new Date().toISOString(),
        achievements: {
          first_match: { progress: 1, unlockedAt: new Date().toISOString() },
          first_merge: { progress: 1, unlockedAt: new Date().toISOString() },
          rank_capitan: { progress: 6, unlockedAt: new Date().toISOString() },
          rank_campeon: { progress: 8, unlockedAt: new Date().toISOString() },
          rank_eterno: { progress: 8 },
          first_win: { progress: 1, unlockedAt: new Date().toISOString() },
          first_share: { progress: 1, unlockedAt: new Date().toISOString() },
          ten_matches: { progress: 10, unlockedAt: new Date().toISOString() },
        },
        countedGameSeeds: [],
      }),
    );
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(1600);

  const onboardingVisible = await page
    .locator(".onboarding-backdrop")
    .isVisible({ timeout: 5000 })
    .catch(() => false);

  if (onboardingVisible) {
    await page.screenshot({
      fullPage: true,
      path: `${outputDir}/${viewport.name}-onboarding.png`,
    });

    const onboardingButton = page.getByRole("button", {
      name: /Entendido, jugar/i,
    });

    try {
      await page.locator(".onboarding-panel").evaluate((panel) => {
        panel.scrollTop = panel.scrollHeight;
      });
      await onboardingButton.click({ timeout: 5000 });
    } catch {
      await page.evaluate(() => {
        window.localStorage.setItem("gravity-crema-onboarding-v1", "seen");
        window.localStorage.setItem("gravity-crema-onboarding-v2", "seen");
        window.localStorage.setItem("gravity-crema-onboarding-v3", "seen");
      });
      await page.reload({ waitUntil: "networkidle" });
      await page.waitForTimeout(1600);
    }

    await page.waitForTimeout(250);
  }

  for (const view of views) {
    if (view.name !== "juego") {
      await page.getByRole("button", { name: view.label }).click();
    } else {
      await page.getByRole("button", { name: "Juego" }).click();
    }

    await page.screenshot({
      fullPage: true,
      path: `${outputDir}/${viewport.name}-${view.name}.png`,
    });
  }

  await context.close();
}

await browser.close();

console.log(`Capturas QA generadas en ${outputDir}`);
