# G1 — i18n base y pantallas de juego

Riesgo: mecánico — estándar de fábrica ya aprobado, sin contrato externo.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G1, §6 cambios del concilio).

## Por qué
gravitU solo existe en español. v1.0.0 exige ES/EN con default ES explícito y selector persistente.

## Qué cambia
- `src/i18n/`: `es.ts` (fuente), `en.ts` (tipado contra las claves de `es`), `index.ts` con `translate(lang, key, params)`,
  `createTranslator`, `localeFor`, contexto React `I18nProvider`/`useI18n`.
- `UserPreferences.language` (`"es" | "en"`, default `"es"`, cae a `"es"` si falta o está corrupto). `loadPreferences`
  devuelve copia (no el objeto compartido). Almacenamiento inyectable (`storage` con default `window.localStorage`) en
  todo `persistence.ts`; lo reusan G3 y G6.
- Selector: Ajustes (dos opciones Español/English) y botón compacto en la barra (código del idioma, 42 px) colocado a la
  IZQUIERDA de los botones existentes: la barra está alineada a la derecha, así que Ajustes/Ayuda/Reiniciar no se mueven
  y las coordenadas del smoke Android (`android-smoke-test.mjs:411-437`) siguen válidas (se mide).
- `<html lang>` sigue al idioma; cambio sin recarga.
- Migran App, SettingsModal, HowToPlayModal, OnboardingOverlay, TutorialStory, GameOverModal (incluye texto de compartir y
  `toLocaleString` según idioma en esos archivos). Los labels de fichas siguen saliendo del JSON (se traducen en G2).
- `data-testid` en barra, pestañas y botón del onboarding; `scripts/qa-visual-mobile.mjs` usa `-onboarding-v3` y esos testid.

## Fuera de alcance
Collection/Stats/Achievements, `localAchievements.ts`, labels de fichas, `index.html` meta, `VITE_SHARE_URL` (G2).
