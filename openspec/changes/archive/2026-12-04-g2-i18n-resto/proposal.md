# G2 — i18n del resto

Riesgo: mecánico — estándar de fábrica ya aprobado, sin contrato externo.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G2, §6 cambios del concilio).

## Por qué
Tras G1 quedan en español fijo Álbum, Stats, Logros (pantalla y toast), los nombres de las 12 fichas y el
`toLocaleString("es-PE")` de Stats. Compartir manda `window.location.href` (en Android `https://localhost/`).

## Qué cambia
- Claves i18n `tile.<key>.label|short|description` para las 12 fichas (glosario EN en `design.md`) y
  `achievement.<id>.title|description` para los 8 logros. Helpers tipados en `src/i18n/content.ts`.
- `localAchievements.ts`: las definiciones guardan solo `id` y `target` (el guardado ya solo tenía id/progreso).
- Collection, Stats, Achievements, Toast, TileView, Board, TutorialStory, HowToPlay, GameOver y App muestran
  fichas por `key` vía i18n; Stats formatea con `locale` del idioma activo.
- `analytics.ts`: `milestone.label` → `key`, `share.highest_label` → `highest_key` (stats y logros no leen texto).
- `share.ts`: `url` opcional; `buildSharePayload(text, url)` puro; App usa `import.meta.env.VITE_SHARE_URL` y si
  falta no manda URL. `.env.example` con la variable comentada.
- `label`/`shortLabel` siguen en `onceCremaSafe.json` (el tipo `TileLevel` es del motor, que no se toca), pero la UI
  ya no los lee.
- `manifest.webmanifest` y meta description de `index.html` quedan en ES (idioma por defecto).

## Fuera de alcance
Tema oscuro (G3), cambios de layout, claves de almacenamiento.
