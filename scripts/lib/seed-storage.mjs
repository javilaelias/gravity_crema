// Siembra de localStorage para capturas (QA visual G8 y ficha de tienda G9). Corre DENTRO de la página
// (page.evaluate serializa la función): debe ser autocontenida.
export function seedStorage({ language, theme, onboardingSeen }) {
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
