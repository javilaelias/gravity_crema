# gravitU (gravity_crema) — Estado del proyecto

Fecha de corte: 2026-12-04 (compactado en el alta de rollout; el detalle anterior está en git, commit `20e9610`).

## Estado actual

- **Producto:** juego casual tipo 2048 con 12 fichas futboleras crema (Hincha → Gloria máxima), tutorial en cuento de 3 niveles, colección, logros y stats locales, compartir resultado. Nombre público `gravitU`.
- **Versión:** `1.0.0` (`versionCode 3`), web/PWA y Android. Nunca publicado.
- **En curso:** plan a v1.0.0 en `cola-trabajo.md` (pre-aprobado: `openspec/changes/plan-v1-0-0/concilio.md`). G1 hecho: i18n ES/EN (`src/i18n/`, selector en barra y Ajustes); detalle en `openspec/changes/archive/2026-12-04-g1-i18n-base`.
- G2 hecho: i18n de Álbum/Stats/Logros/fichas, compartir con `VITE_SHARE_URL`; detalle en `openspec/changes/archive/2026-12-04-g2-i18n-resto`.
- G3 hecho: tema Sistema/Claro/Oscuro por tokens `[data-theme]` y fichas `data-tile`, AA medido; detalle en `openspec/changes/archive/2026-12-04-g3-tema-claro-oscuro`.
- G4 hecho: movimiento < 300 ms, `:active` y reduce-motion (transiciones y loader); detalle en `openspec/changes/archive/2026-12-04-g4-movimiento-reduce-motion`.
- G5 hecho: marca sin letras (pelota sobre fichas), splash por tema, iconos y splash nativo regenerados, SW v2; detalle en `openspec/changes/archive/2026-12-04-g5-marca-final`.
- G6 hecho: política ES/EN borrador (`docs/PRIVACY.md`, `privacy.html`), Borrar mis datos, SW v3; detalle en `openspec/changes/archive/2026-12-04-g6-privacidad-datos`.
- G7 hecho: enganche futuro a CremayGuinda solo documentado (`docs/INTEGRACION-CREMAYGUINDA.md`); sigue APARTE en v1.0.0; detalle en `openspec/changes/archive/2026-12-04-g7-integracion-cremayguinda`.
- G9 hecho: ficha Play ES/EN borrador (`docs/PLAY-STORE.md`), assets en `store/` (`npm run store:assets`); detalle en `openspec/changes/archive/2026-12-04-g9-ficha-tienda`.
- G10 hecho: v1.0.0, APK debug y smoke Android ES/EN (selector de idioma, `adb -s emulator-*`); detalle en `openspec/changes/archive/2026-12-04-g10-v1-android`.
- Lanzador `run.bat` (llama a `LEVANTAR_WEB.bat`) y `.gitattributes` LF; detalle en `openspec/changes/archive/2026-12-04-run-bat-lanzador`.

## Stack e infraestructura

- Vite 6 + React 18 + TypeScript; motor propio en `src/game` (con tests); UI en `src/ui`; servicios en `src/services`.
- Solo `localStorage` (claves `gravity-crema-save-v1`, `-onboarding-v3`, `-preferences-v1`, `-local-stats-v1`, `-local-achievements-v1`). Sin backend, red, cuentas ni analytics externo.
- PWA: `public/manifest.webmanifest` + `public/sw.js` (caché `gravity-crema-v3`; no se registra en nativo ni en dev).
- Android: Capacitor 7, appId `com.gravitycrema.oncecrema`, minSdk 23, compile/target 35; plugins haptics, share, splash-screen, status-bar.
- Repo: `https://github.com/javilaelias/gravity_crema` (rama `master`).

## Comandos

- Web: `run.bat` o `LEVANTAR_WEB.bat` (Vite en `http://127.0.0.1:5173`) o `npm run dev`.
- Verificación: `npm run typecheck`, `npm run test` (Vitest, entorno node), `npm run build`.
- QA visual: `npm run build && npm run qa:visual:mobile` (es/en × tema × 360/412, falla si hay desbordes; detalle en `archive/2026-12-04-g8-portabilidad-qa-visual`).
- Android: `npm run android:assets`, `android:sync`, `android:debug`, `android:smoke`, `android:setup-avd` (AVD `GravityCrema_API35_CI`, AOSP API 35 sin Google Play), `android:bundle` (requiere keystore).
- `CERO.ps1` (`-Validate`, `-AndroidDebug`, `-AndroidBundle`): inventario y arranque.

## Hallazgos y riesgos vigentes

- **Keystore:** la original no está en este repo ni en esta PC y nunca se publicó; se creará una nueva (M1, manual). `android/keystores/` y `android/keystore.properties` son secretos ignorados.
- **Java:** `.tools/jdk21` puede faltar en otro equipo; configurar Java 21 a mano.
- **Emulador:** usar solo `GravityCrema_API35_CI`; las imágenes con Google Play o 16 KB page-size dieron ANR/crashes de WebView.
- **Smoke Android:** `scripts/android-smoke-test.mjs` toca coordenadas fijas (líneas 411-437); se rompe si cambia la barra superior.
- **Service worker:** sirve cache-first los archivos sin hash; el shell solo se guarda en `/` o `/index.html` (G6); subir `CACHE_NAME` al cambiar archivos sin hash.
- **Compartir:** en Android manda `https://localhost/` (`App.tsx:358`); se corrige en G2 con `VITE_SHARE_URL`.
- **Build QA:** `npm run build:qa` habilita el Game Over forzado; el `dist/` normal debe quedar limpio de `qa_force_game_over` y `VITE_ENABLE_QA_HOOKS`.
- **`qa/`:** solo se versiona lo declarado en `qa/README.md` (G8); el resto se ignora.
- **Marca:** "crema" evoca al club; la app no usa escudo, nombre oficial ni "la U".

## Pendientes

Ver `cola-trabajo.md` y `PENDIENTES-USUARIO.md` (M1–M4 manuales). Fuera de alcance de v1.0.0: AdMob, analytics externo, ranking/backend, iOS, subir a Play, temas de otros equipos.

## Cierre de lote (JuvinRelease)

- [x] CERO.ps1/CERO.sh ejecutado desde cero
- [ ] migraciones aplicadas sobre BD vacía — N/A: sin BD (solo localStorage)
- [ ] .env.example reconciliado con .env — N/A: sin .env (solo `VITE_SHARE_URL` opcional en .env.local, no secreta)

## Cierres de rollout

- 2026-12-04 cierre del lote: CIERRE PENDIENTE: falta mv.json en la raiz del repo
