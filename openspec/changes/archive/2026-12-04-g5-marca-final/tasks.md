# Tareas G5

- [x] 1. SVG any, maskable y favicon con la marca final (sin texto)
- [x] 2. Foreground adaptativo desde el maskable en `generate-android-assets.mjs`; `npm run android:assets`
- [x] 3. `BrandMark` en `AppSplash` y tokens `--splash-*` por tema
- [x] 4. `CACHE_NAME` v2; test `src/ui/brand.test.ts`
- [x] 5. typecheck + test + build, `dist/` limpio; capturas de icono, maskable y splash (claro/oscuro, ES/EN, reduce)
- [x] 6. Fila M4 en `PENDIENTES-USUARIO.md` (aprobación de marca, provisional = lo generado)

## Cierre
Puerta de salida: `/code-review high` con 9 hallazgos. Corregidos los 4 de G5: salto de color splash nativo→web en claro (variantes `drawable-*-night-*`), SW que podía guardar iconos viejos (`cache: "reload"`), borde de la marca en splash oscuro (anillo dorado), `theme_color` del manifest. Descartados: favicon simplificado (intencional a 16–32 px) y 4 de G1–G3 ya commiteados, fuera de alcance (matchMedia `addListener` iOS ≤13, compartir web sin URL si falta `VITE_SHARE_URL`, radiogroups sin flechas, texto EN del tutorial). juvinqa APROBADO (Nivel 2). UI manejada con Playwright sobre `vite preview` 360 px: splash ES-claro y EN-oscuro con reduce (loader estático), ES-oscuro y EN-claro sin él, sin errores de consola; iconos/manifest 200. Barra superior sin cambios: smoke Android sin recalibrar. Sin AVD: icono y splash nativos verificados por imagen (`qa/g5-marca/`). Aprobación estética final: M4.
