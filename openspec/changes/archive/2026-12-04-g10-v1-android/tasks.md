# Tareas G10

- [x] 1. Versión 1.0.0 / versionCode 3
- [x] 2. Smoke: `adb -s emulator-*`, coordenadas validadas/recalibradas, pasada EN tocando el selector
- [x] 3. `android:sync`, `android:debug` (gravitU-debug.apk), `android:smoke` verde ES/EN con capturas
- [x] 4. typecheck + test + build verdes; `dist/` limpio de hooks QA

## Cierre
Puerta de salida: `/code-review low` con 1 nit (orden lexicográfico al elegir el JDK en `.tools/jdk21`) corregido con `localeCompare` numérico; nada descartado. juvinqa APROBADO (Nivel 2 por capturas). Flujo manejado en el AVD `GravityCrema_API35_CI`: onboarding → swipe → ajustes → ayuda → fin de partida en ES; toque al selector de idioma → mismas pantallas en EN (verificado por uiautomator y capturas `qa/android-smoke-en-*.png`). Coordenadas de la barra validadas, sin recalibrar (ajustes 705, ayuda 850; idioma 565). Extra: `build-android-{debug,release}.mjs` usan `.\gradlew.bat` y cualquier `jdk-21*` de `.tools/jdk21`.
