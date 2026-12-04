# G6 — Privacidad y datos

Riesgo: mecánico — sin red, auth ni secretos.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G6; §2 Privacidad; §6: SW cachea el shell solo en `/` o `/index.html`).

## Por qué
Play exige una política de privacidad y el usuario debe poder borrar sus datos locales.

## Qué cambia
- `docs/PRIVACY.md` y `public/privacy.html` (ES/EN, BORRADOR) con el inventario real: claves `gravity-crema-save-v1`,
  `-onboarding-v3`, `-preferences-v1`, `-local-stats-v1`, `-local-achievements-v1` + caché del service worker; plugins
  Capacitor (haptics, share, splash, status bar) sin envío de datos; sin red, cuentas, anuncios ni analytics externo
  (`analytics.ts` solo alimenta stats/logros locales). Si se añade AdMob/Firebase, se actualiza antes. Contacto:
  `CONTACTO_PENDIENTE` + fila M3 en `PENDIENTES-USUARIO.md`.
- `privacy.html` usa el mismo script anti-parpadeo de tema que `index.html` y estilos por `[data-theme]`; enlace
  "Volver al juego" a `/` (en Android no hay botón atrás de WebView).
- Ajustes: sección "Privacidad" con enlace a `/privacy.html` (`#en` si el idioma es EN) y "Borrar mis datos" con
  confirmación en línea (Cancelar / Sí, borrar).
- `src/services/dataReset.ts`: `clearLocalData(storage)` borra toda clave con prefijo `gravity-crema-` (incluye
  `-onboarding-v1/-v2` viejas); `clearOfflineCaches(caches)` borra las cachés `gravity-crema-*`; la app recarga.
- `public/sw.js`: guarda la navegación como `/index.html` solo si la ruta es `/` o `/index.html`; `privacy.html` en
  `APP_SHELL`; `CACHE_NAME` → `gravity-crema-v3`.
- Tests: borrado por prefijo con almacenamiento inyectable (cero claves `gravity-crema-*`, ajenas intactas), cachés,
  SW (ruta del shell, v3, `privacy.html`), política coincide con las claves del código, i18n ES/EN.

## Fuera de alcance
Titular/correo y URL pública (M3, manual); barra superior sin cambios (smoke Android sin recalibrar).
