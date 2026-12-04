# Tareas — G1

- [x] 1. `src/i18n/` (es, en, translate, provider) + test de paridad e interpolación
- [x] 2. `persistence.ts`: `language`, copia de defaults, storage inyectable + tests
- [x] 3. Migrar App, SettingsModal, HowToPlayModal, OnboardingOverlay, TutorialStory, GameOverModal
- [x] 4. Selector en Ajustes y barra (medir 360 px), `<html lang>`
- [x] 5. `data-testid` + `qa-visual-mobile.mjs` (clave v3, selectores por testid)
- [x] 6. typecheck + test + build verdes, `dist/` limpio de hooks QA, `qa:visual:mobile` corre

## Cierre
Puerta de salida: `/code-review low` sin hallazgos; juvinqa N2 RECHAZADO por falso positivo de Secretos (`PREFERENCES_KEY` en test) → renombrado a `PREFERENCES_STORAGE_ID`; notas corregidas (línea en blanco en App, botones del selector a 44 px); re-QA APROBADO. Descartado: evento analytics de idioma (el tipo `settings_change` no lo admite; tocaría stats/logros). UI manejada: onboarding ES→jugar, barra EN↔ES sin recarga, Ajustes Español/English, Ayuda en EN, 360/412 px, con y sin reduced-motion (tema oscuro llega en G3). Barra 360 px: acciones 152-344, sin desborde; smoke Android sin recalibrar (botones existentes no se mueven).
