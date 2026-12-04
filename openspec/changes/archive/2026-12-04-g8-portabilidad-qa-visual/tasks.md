# Tareas G8

- [x] 1. `qa-visual-mobile.mjs`: matriz idioma × tema × ancho × vistas, detector de desbordes, preview propio
- [x] 2. `qa/README.md` + `.gitignore` + `git rm --cached` de lo generado
- [x] 3. `npm ci` + typecheck + test + build verdes; script con 0 desbordes; `dist/` limpio de hooks QA

## Cierre
Puerta de salida: `/code-review low` con 0 hallazgos. La matriz encontró desbordes reales a 360 px: «gravitU» y la eyebrow chocaban con las acciones de la barra (ES/EN), y «ACADEMY» se cortaba en la ficha chica del tutorial (EN). Corregido con CSS solo bajo 381 px (el smoke Android a 412 dp no se recalibra) y la ficha chica a 0.4rem. Descartados como falsos positivos del detector, ya excluidos: el carrusel `.progress-strip` y el splash. Nota de juvinqa aplicada (paréntesis en la condición). juvinqa APROBADO (Nivel 2). UI manejada con Playwright sobre `vite preview`: es/en × claro/oscuro × 360/412 con reduce-motion, onboarding + juego/álbum/stats/logros, 40 capturas, 0 desbordes.
