# Tareas G6

- [x] 1. `src/services/dataReset.ts` + tests (prefijo, cachés)
- [x] 2. `public/sw.js`: shell solo en `/`/`/index.html`, `privacy.html` en `APP_SHELL`, `CACHE_NAME` v3
- [x] 3. `docs/PRIVACY.md` y `public/privacy.html` (ES/EN, BORRADOR, anti-parpadeo de tema)
- [x] 4. Ajustes: sección Privacidad (enlace + Borrar mis datos con confirmación), claves i18n ES/EN
- [x] 5. Test de coherencia política ↔ claves del código y SW
- [x] 6. Fila M3 en `PENDIENTES-USUARIO.md` (`CONTACTO_PENDIENTE`)
- [x] 7. typecheck + test + build, `dist/` limpio y con `privacy.html`; smoke ES/EN claro/oscuro reduce

## Cierre
Puerta de salida: `/code-review low` con 2 hallazgos. Corregido: borrar podía reescribirse durante el await de cachés (se limpia localStorage de nuevo antes de `location.replace`; sin handlers pagehide/beforeunload). Descartado: el SW recrea `gravity-crema-v3` al recargar (solo archivos de la app, la política lo dice). Corregido además el botón de peligro (especificidad de `.button`). juvinqa APROBADO (Nivel 2). UI manejada con Playwright sobre `vite preview` 360 px en ES-claro/EN-oscuro con reduce y ES-oscuro/EN-claro sin él: Ajustes → Privacidad → política (`#en` en EN, tema correcto), Borrar → confirmar (foco a Cancelar), recarga limpia (tutorial vuelve, prefs por defecto, clave ajena intacta); SW: shell intacto tras abrir privacy.html y ambas páginas offline; 0 errores de consola. Barra superior sin cambios: smoke Android sin recalibrar. Titular/correo/URL: M3.
