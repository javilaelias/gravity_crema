# G8 — Portabilidad y matriz de QA visual

Riesgo: mecánico.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G8; §6: solo amplía la matriz, la clave de onboarding ya se corrigió en G1).

## Por qué
La QA visual solo cubría ES/sistema y no medía desbordes de texto; `qa/` versiona 53 archivos generados (logcat, ANR, XML, PNG).

## Qué cambia
- `scripts/qa-visual-mobile.mjs`: matriz idioma (es/en) × tema (light/dark) × 360/412 px × 4 vistas (juego, álbum,
  stats, logros) + onboarding. Fija idioma y tema escribiendo `gravity-crema-preferences-v1` (mismo formato que la app).
  En cada vista detecta desbordes: página más ancha que el viewport, elementos que salen por la derecha y textos
  recortados (`scrollWidth > clientWidth` en elementos con texto propio). Reporta todos y sale con código 1 si hay alguno.
  Capturas: `qa/mobile-visual/<idioma>-<tema>-<ancho>-<vista>.png`.
- Sin URL, el script levanta `vite preview` sobre `dist/` (API de Vite, sin dependencia nueva) y lo cierra al terminar:
  mismo comando en cualquier PC (`npm run build && npm run qa:visual:mobile`). Con URL, la usa.
- Limpieza: `git rm --cached` de lo generado en `qa/`; `.gitignore` ignora `qa/*` salvo lo declarado:
  `qa/README.md` y los generadores `qa/g5-marca/*.mjs`.
- Portabilidad: `npm ci` + typecheck + test + build sin `.tools/` (solo los scripts Android usan `.tools/`).

## Fuera de alcance
Cambios de UI (si aparece un desborde real, se corrige solo el CSS/texto que lo causa); smoke Android.
