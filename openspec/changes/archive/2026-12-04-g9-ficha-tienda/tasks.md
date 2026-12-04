# Tareas G9

- [x] 1. Extraer la siembra de storage a `scripts/lib/seed-storage.mjs` y reusarla en `qa-visual-mobile.mjs`
- [x] 2. `scripts/generate-store-assets.mjs` + `npm run store:assets`; generar `store/`
- [x] 3. `docs/PLAY-STORE.md` ES/EN con conteos verificados por script
- [x] 4. typecheck/test/build verdes, `dist/` limpio de hooks QA; ninguna mención al club

## Cierre
Puerta de salida: /code-review low sin hallazgos. juvinqa RECHAZADO 1ª vez (gráfico 1024×500 con canal alfa) → corregido con `.removeAlpha()` y regenerado; re-QA APROBADO. Corrección propia: "U" destacada en dorado en el gráfico → un solo color. Sin UI tocada (solo docs, script y assets); qa:visual:mobile 0 desbordes tras extraer seed-storage.
