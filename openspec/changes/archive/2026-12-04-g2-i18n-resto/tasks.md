# Tareas — G2

- [x] 1. Claves `tile.*`, `achievement.*`, `collection.*`, `stats.*`, `achievements.*` en es/en + `src/i18n/content.ts`
- [x] 2. `localAchievements.ts` sin textos; analytics con `key`/`highest_key`
- [x] 3. Migrar Collection, Stats, Achievements, Toast, TileView, Board, TutorialStory, HowToPlay, GameOver, App
- [x] 4. `share.ts` con `url` opcional + `VITE_SHARE_URL` + `.env.example`
- [x] 5. Tests `content.test.ts` y `share.test.ts`; typecheck + test + build verdes, `dist/` limpio de hooks QA

## Cierre
Puerta de salida: `/code-review low` sin hallazgos; nada corregido ni descartado. juvinqa N2 APROBADO. UI manejada (Playwright, 360 px, ES/EN, con y sin reduced-motion): onboarding, ayuda/tutorial, juego ~60 movimientos, Álbum, Stats, Logros, Compartir (portapapeles con `VITE_SHARE_URL`), toast de logro y game over en EN; sin restos en ES ni desbordes; tema oscuro llega en G3. `manifest.webmanifest` y meta description de `index.html` quedan en ES (idioma por defecto). Smoke Android sin recalibrar (la barra no cambia). Nota previa: el toast de logro persiste sobre otras pestañas.
