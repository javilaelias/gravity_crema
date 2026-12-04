# G3 — Tema claro/oscuro

Riesgo: mecánico — estándar de fábrica (tokens `[data-theme]`), sin contrato externo ni dependencias.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G3, §6 cambios del concilio).

## Por qué
La app solo tiene paleta clara fija en `:root` y colores de ficha inline desde el JSON; el estándar UI pide
claro/oscuro por tokens, con default del sistema y sin parpadeo.

## Qué cambia
- `src/theme/index.ts`: `ThemePreference` (`system|light|dark`), `resolveTheme`, `nextThemePreference`,
  `applyTheme` (atributo `data-theme`, `color-scheme`, `meta[name=theme-color]`, `StatusBar` nativo).
- `UserPreferences.theme` (default `system`, tolerante a ausente/corrupto; misma clave de almacenamiento).
- `style.css`: tokens semánticos de página (`--page-*`, `--surface*`, `--heading`, `--soft-*`, `--faint`, …)
  redefinidos en `:root[data-theme="dark"]`; modales/splash/toast siguen guinda en ambos temas.
- Fichas: `data-tile={level.key}` + `--tile-<key>-bg/-fg` por tema (Tablero, Álbum, Stats, Tutorial).
  `eterno` y `gloria-maxima` con anillo dorado en oscuro.
- Toggle: botón en la barra (ciclo Sistema→Claro→Oscuro, a la izquierda del idioma: los botones existentes
  no se mueven) y control segmentado en Ajustes. i18n ES/EN.
- `index.html`: script inline anti-parpadeo + `meta color-scheme`. Splash nativo Android: guinda único.
- `nativeChrome.ts`: la barra de estado sigue al tema (deja de fijar `#5b1020`).
- `--muted` claro `#826a58` → `#76604f` (4.35 → 5.08:1 sobre la página, para llegar a AA).

## Fuera de alcance
Movimiento (G4), marca/splash (G5), claves de almacenamiento nuevas, colores del JSON (motor).
