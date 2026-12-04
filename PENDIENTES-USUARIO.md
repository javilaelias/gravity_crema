# Pendientes del usuario — gravity_crema

Acciones que solo puede hacer el dueño. El agente deja un provisional seguro y sigue.

- [ ] **M4 — aprobar o reemplazar la marca de G5** (2026-12-04). Provisional en uso: pelota cayendo sobre tres
  fichas (sin letras ni escudo) en `public/icons/app-icon.svg`, `maskable-icon.svg`, `public/favicon.svg` y
  `src/ui/BrandMark.tsx`. Revisar `qa/g5-marca/icons-sheet.png` y `qa/g5-marca/splash-sheet.png`. Si se
  reemplaza: editar los SVG (y `BrandMark.tsx` con la misma geometría) y correr `npm run android:assets`.
- [ ] **M3 — política de privacidad: titular, correo y URL pública** (2026-12-04). Provisional en uso: borrador
  ES/EN en `docs/PRIVACY.md` y `public/privacy.html` (dentro de la app, Ajustes → Privacidad) con el marcador
  `CONTACTO_PENDIENTE`. Revisar el texto, reemplazar el marcador en ambos archivos (mismo texto), quitar
  "BORRADOR / DRAFT" y publicar la página en una URL pública (Play la exige en la ficha).

| # | Pendiente | Valor provisional con el que sigue la cola | Bloquea |
|---|---|---|---|
| 1 | [humano] crear keystore con npm run android:release-key, respaldarla en Drive, luego android:bundle + jarsigner -verify (2026-12-04, rollout) | ninguno: item saltado por el driver | M1 [manual]: firmar el AAB v1.0.0 — decidido 2026-12-03: la keystore original no existe y ... |
| 2 | [humano] probar la APK debug v1.0.0 en un teléfono físico (swipe, compartir, vibración, ES/EN, tema, reduce-motion) y marcar M2 o reportar fallos (2026-12-04, rollout) | ninguno: item saltado por el driver | M2 [manual]: probar la APK en teléfono físico (swipe, compartir, vibración, ES/EN, tema, r... |
| 3 | [humano] definir titular y correo de contacto y publicar privacy.html en una URL pública (2026-12-04, rollout) | ninguno: item saltado por el driver | M3 [manual]: revisar la política, definir titular y correo (reemplaza `CONTACTO_PENDIENTE`... |
| 4 | [humano] aprobar o reemplazar icono y splash de G5 (public/icons/app-icon.svg y maskable-icon.svg) y correr npm run android:assets (2026-12-04, rollout) | ninguno: item saltado por el driver | M4 [manual]: aprobar o reemplazar icono y splash de G5 (`public/icons/app-icon.svg`, `mask... |
