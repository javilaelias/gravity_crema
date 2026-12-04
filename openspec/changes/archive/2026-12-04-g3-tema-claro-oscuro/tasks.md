# Tareas — G3

- [x] 1. `src/theme/index.ts` + `theme` en `UserPreferences` (default `system`, tolerante)
- [x] 2. Tokens semánticos claro/oscuro en `style.css` y fichas por `data-tile`
- [x] 3. Toggle en barra y Ajustes (i18n ES/EN), `applyTheme` + escucha de `prefers-color-scheme`
- [x] 4. Anti-parpadeo en `index.html`, `theme-color`/`color-scheme`, `StatusBar` por tema
- [x] 5. Tests (tema, preferencias, contraste AA de 12 fichas y textos en ambos temas); typecheck + test + build, `dist/` limpio
- [x] 6. Smoke 360/412 px ES/EN claro/oscuro reduce-motion, capturas juego y colección

## Cierre
Puerta de salida: `/code-review low` con 1 nit descartado (tarjeta bloqueada del Álbum "sin fondo": falso, `.is-locked` fija color y fondo). Corregido antes: anillo de `eterno`/`gloria-maxima` salía en tarjetas bloqueadas (data-tile pasó a la ficha desbloqueada). juvinqa N2 APROBADO. UI manejada (Playwright `vite preview`, 360/412 px, ES/EN, claro/oscuro, reduced-motion): default sistema, ciclo de la barra Sistema→Claro→Oscuro persistido, Ajustes segmentado, recarga en oscuro con `data-theme` antes del CSS, juego y Álbum con las 12 fichas. Contraste AA (test): fichas 5.11–18.00:1 en ambos temas, ink/muted/heading 5.08–16.56, anillo dorado ≥ 6.12. Barra 360 px: tema 102-144, idioma 152-194 y resto igual a G1; smoke Android sin recalibrar. Notas: eyebrow y pista de tema en 2+ líneas a 360 px; G10 valida `minLightRatio` del smoke con AVD en oscuro; StatusBar/splash nativo sin probar en AVD (G10/M2).
