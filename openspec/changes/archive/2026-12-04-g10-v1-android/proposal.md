# G10 — v1.0.0 Android

Riesgo: mecánico.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G10; §6: validar coordenadas del smoke y cambiar a EN tocando el selector, sin hook QA nuevo en el build normal; `adb` solo contra `-s emulator-*`).

## Por qué
Cerrar la versión 1.0.0 en Android con un APK debug verificado en ES y EN sobre el AVD de CI.

## Qué cambia
- `android/app/build.gradle`: `versionCode 3`, `versionName "1.0.0"`; `package.json`/`package-lock.json` 1.0.0.
- `scripts/android-smoke-test.mjs`: todo `adb` va con `-s <emulator-*>` (nunca un teléfono); las coordenadas de la
  barra se validan contra la barra actual (G1/G3: tema, idioma, ajustes, ayuda, reiniciar) y se recalibran si hace
  falta; tras la pasada en ES, toca el selector de idioma de la barra y repite las capturas en EN (`android-smoke-en-*`).
- Sin AAB firmado (M1). `dist/` final se reconstruye con `npm run build` normal (sin hooks QA).
