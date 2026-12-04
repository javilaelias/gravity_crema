# G9 — Ficha de tienda (Play Store), BORRADOR

## Por qué
El plan v1.0.0 (§2, G9) pide dejar lista la ficha de Google Play: textos ES/EN y gráficos, sin subir nada.

## Qué cambia
- Nuevo `docs/PLAY-STORE.md` ES/EN: título, descripción corta y larga (con conteo de caracteres contra los
  límites 30/80/4000), categoría, clasificación de contenido, público objetivo y "Seguridad de los datos"
  coherente con `docs/PRIVACY.md` (G6). Textos BORRADOR hasta M3.
- Nuevo `scripts/generate-store-assets.mjs` (`npm run store:assets`, usa `playwright` y `sharp` ya instalados):
  capturas 1080×1920 (viewport 360×640 × 3) de juego/álbum/stats/logros en ES y EN, claro y oscuro (16);
  icono 512 desde `public/icons/app-icon.svg`; gráfico destacado 1024×500 sin transparencia. Salida en `store/`.
- La siembra de `localStorage` de `qa-visual-mobile.mjs` pasa a `scripts/lib/seed-storage.mjs` para reusarla.
- Sin cambios en `src/`, `public/` ni dependencias.

## Fuera de alcance
Subir a Play, cuestionario IARC real, firmado (M1), URL pública de la política (M3).

Riesgo: pequeño (docs y assets generados)
