# gravitU - Estado del proyecto

Fecha de corte: 2026-05-26

## Producto

Juego casual mobile-first inspirado en 2048, con identidad futbolera crema en version comercialmente segura. Nombre actual de app: `gravitU`. Objetivo actual: MVP web movil + Android empaquetado con buena base de retencion local.

## Infraestructura actual

- Frontend: Vite + React + TypeScript.
- Motor de juego: logica propia en `src/game`.
- UI: componentes React en `src/ui`.
- Persistencia local: `localStorage`.
- PWA: manifest y service worker en `public`.
- Android: Capacitor 7.
- App Android: `com.gravitycrema.oncecrema`.
- Android SDK: minSdk 23, compileSdk 35, targetSdk 35.
- Plugins nativos: haptics, share, splash-screen, status-bar.
- Java local: `.tools/jdk21/jdk-21.0.11+10`.
- Scripts clave:
  - `npm run dev`
  - `npm run build`
  - `npm run build:qa`
  - `npm run test`
  - `npm run typecheck`
  - `npm run android:debug`
  - `npm run android:bundle`
  - `npm run android:smoke`
  - `npm run android:setup-avd`
  - `npm run qa:visual:mobile`

## MCP y agentes

Capacidades disponibles en la sesion Codex:

- MCP OpenAI docs: `mcp__openaiDocs__`.
- MCP Canva: `mcp__codex_apps__canva`.
- Agentes: `multi_agent_v1` con roles `explorer`, `worker` y `default`.

Nota: los MCP y agentes viven en el host Codex. No son procesos locales del repo, por eso `CERO.ps1` los documenta y prepara el proyecto, pero no los puede iniciar como servicios npm.

En esta sesion se hizo un llamado real a herramientas de productividad:

- `tool_search`: busqueda de herramientas de subagentes.
- `functions.list_mcp_resources`: comprobacion general de recursos MCP.
- `mcp__openaiDocs__.list_openai_docs`: comprobacion del servidor MCP de docs OpenAI.
- `multi_agent_v1.spawn_agent`: agente `explorer` usado para revisar infraestructura y riesgos del bootstrap.

Correccion MCP local aplicada:

- Archivo actualizado: `C:\Users\jgae1\.codex\config.toml`.
- Backup creado: `C:\Users\jgae1\.codex\config.toml.backup-20260524-005727`.
- Causa detectada: los paquetes MCP lanzados con `npx` fallaban por dependencia faltante `zod`.
- Solucion aplicada: los servidores `memory`, `sequential` y `projectFs` ahora arrancan con `npx.cmd -p zod -p ...`.
- `projectFs` apunta ahora a `E:\gravity_crema`.
- Requiere reiniciar o recargar Codex para que el cliente haga el handshake MCP de nuevo.

## Archivos operativos nuevos

- `CERO.ps1`: inventaria infraestructura, valida herramientas, instala dependencias si faltan y levanta la web.
- `LEVANTAR_WEB.bat`: inicia la app web en `http://127.0.0.1:5173`.
- `ESTADO_PROYECTO.md`: resumen vivo del estado del proyecto.
- `scripts/qa-visual-mobile.mjs`: genera capturas Playwright de Juego, Album, Stats y Logros en 360px y 412px.
- `scripts/android-smoke-test.mjs`: instala el APK debug, limpia datos, abre la app en emulador/dispositivo, supera onboarding, ejecuta un swipe y guarda capturas Android.
- `scripts/setup-android-ci-avd.ps1`: instala/crea el AVD QA `GravityCrema_API35_CI` con imagen AOSP API 35 sin Google Play.

## Hecho hasta hoy

- MVP jugable tipo 2048.
- Motor de movimiento, merge, spawn y game over.
- Progresion tematica de fichas.
- UI mobile-first para partida.
- Persistencia de partida y record.
- PWA instalable.
- Capacitor Android configurado.
- Generacion de assets Android.
- APK debug y AAB release generados.
- Scripts Android de debug, bundle, run, sync y smoke test.
- Onboarding inicial.
- Modal "Como jugar".
- Ajustes de sonido, vibracion y repetir tutorial.
- Feedback sonoro y haptico.
- Compartir resultado.
- Analytics interno tipado.
- Estadisticas locales.
- Logros locales.
- Toast de logro desbloqueado.
- Vista de coleccion.
- Vista de stats.
- Vista de logros.
- Splash interno visible al abrir la app.
- Tutorial inicial v2 con instrucciones claras:
  - Deslizar.
  - Fusionar fichas iguales.
  - Cuidar espacio, objetivo y condicion de fin.
- El tutorial inicial usa `gravity-crema-onboarding-v2`, por lo que vuelve a mostrarse tras actualizar desde builds anteriores.
- Tutorial inicial v3 convertido en cuento/demo de 3 niveles:
  - Explica el turno del jugador y la respuesta del tablero.
  - Muestra fusiones Hincha, Socio y Canterano.
  - Aclara como gana el jugador y como termina/gana el tablero.
  - Usa `gravity-crema-onboarding-v3`, por lo que vuelve a mostrarse tras instalar este APK.
- Pantalla de fin de partida redisenada:
  - Mensaje segun victoria o derrota.
  - Resumen de puntaje, mejor ficha y record.
  - Consejo de siguiente intento.
  - Acciones grandes para otra partida y compartir resultado.
- Nombre publico actualizado a `gravitU` en web, PWA y Android.
- Icono temporal de prueba `gU` generado para web/PWA y Android.
- APK debug copiado con nombre comercial de prueba: `gravitU-debug.apk`.
- Version de release Android fijada en `versionName 0.1.0` y `versionCode 2`.
- AAB release firmado generado con nombre comercial: `gravitU-release-v0.1.0-code2.aab`.
- El forzado QA de Game Over fue retirado del reducer publico; queda como estado local solo para builds QA.
- QA visual mobile automatizada con Playwright.
- Ajuste visual en Stats para que la ficha compacta no corte nombres largos como Campeon.
- Smoke Android funcional automatizado:
  - Usa `android/app/build/outputs/apk/debug/gravitU-debug.apk` si existe; mantiene fallback a `app-debug.apk`.
  - AVD por defecto: `GravityCrema_API35_CI`.
  - Imagen del AVD: `system-images;android-35;default;x86_64`.
  - No incluye Google Play Store (`com.android.vending` no existe).
  - Detecta dialogos ANR del sistema y no acepta falsos positivos.
  - Rechaza capturas vacias, splash o fondos planos usando metricas de imagen.
  - Captura onboarding, tablero cargado, tablero despues de un swipe, Ajustes, Como jugar y Game Over.
  - El APK debug se compila con `npm run build:qa` para forzar Game Over de forma determinista.
  - El build web normal usa `npm run build`, fuerza QA off y se verifico `dist/` limpio de `qa_force_game_over` y `VITE_ENABLE_QA_HOOKS`.
  - Smoke validado despues del rename/splash/icono el 2026-05-24.
  - Smoke validado despues del tutorial inicial v2 el 2026-05-24.
  - Smoke validado despues del rediseño de fin de partida el 2026-05-24.

  - Smoke validado despues de preparar release v0.1.0/code2 el 2026-05-25.
  - Release assets y JS dentro del AAB validados sin `qa_force_game_over` ni `VITE_ENABLE_QA_HOOKS`.
  - Firma basica del AAB validada con `jarsigner -verify`; quedan warnings esperados por certificado local auto-firmado.
  - Smoke validado despues del tutorial/cuento v3 el 2026-05-26.

## Artefactos actuales

- APK debug: `android/app/build/outputs/apk/debug/gravitU-debug.apk`.
- APK debug Gradle original: `android/app/build/outputs/apk/debug/app-debug.apk`.
- SHA-256 APK `gravitU-debug.apk`: `1A4834FFB5BDBE19C2E55295FE0D53EF4E725ABA856AD3F182E2FE330C0FA2A9`.
- AAB release Play/Internal test: `android/app/build/outputs/bundle/release/gravitU-release-v0.1.0-code2.aab`.
- AAB release Gradle original: `android/app/build/outputs/bundle/release/app-release.aab`.
- SHA-256 AAB `gravitU-release-v0.1.0-code2.aab`: `8057A2D311A82D78E195A7AE51659209B45AC99C974586FD23FD6796E7EBB90E`.
- Preview usada durante desarrollo: `http://127.0.0.1:4173`.
- Web dev recomendada: `http://127.0.0.1:5173`.
- AVD QA/CI local: `GravityCrema_API35_CI`.
- Capturas QA mobile: `qa/mobile-visual`.
- Capturas smoke Android:
  - `qa/android-smoke-before-play.png`.
  - `qa/android-smoke-loaded.png`.
  - `qa/android-smoke-after-swipe.png`.
  - `qa/android-smoke-settings.png`.
  - `qa/android-smoke-help.png`.
  - `qa/android-smoke-game-over.png`.

## Riesgos operativos conocidos

- `android:bundle` requiere `android/keystore.properties` y keystore local.
- La keystore local es un secreto y no debe subirse al repositorio.
- Los artefactos `dist/`, APK y AAB son generados; si se necesita certeza, correr build de nuevo.
- `android:smoke` depende de un emulador Android estable.
- Evitar imagenes de emulador con 16 KB page-size para smoke de gameplay; antes generaron ANR/crashes de WebView.
- El AVD anterior con imagen Google Play API 35 podia lanzar ANR de servicios del sistema/Google Play durante el arranque.
- Para CI usar `GravityCrema_API35_CI`, creado con imagen AOSP sin Google Play.
- En otro equipo puede faltar `.tools/jdk21`; en ese caso configurar Java 21 manualmente.

## Pendiente recomendado

1. Preparacion de release:
   - Icono final de marca.
   - Splash final de marca.
   - Politica de privacidad.
   - Ficha Play Store.
   - Screenshots y textos para prueba interna en Google Play.

2. Monetizacion V1:
   - Definir si usar AdMob.
   - Interstitial solo despues de varias partidas, no en cada game over.
   - Reward opcional en modo futuro, no bloquear MVP.

3. Analytics externo:
   - Conectar el sink actual a Firebase Analytics o GA4.
   - Mantener nombres de eventos ya definidos.

4. QA adicional recomendado:
   - Probar smoke Android en un telefono fisico.
   - Probar compartir resultado en Android real.
   - Automatizar una captura del share sheet si el dispositivo/emulador lo permite.

5. Contenido V2:
   - Eventos temporales.
   - Temas de otros equipos.
   - Modo Gravity Crema como variante futura.

## Comandos recomendados

Arranque completo:

```powershell
.\CERO.ps1
```

Arranque con validacion:

```powershell
.\CERO.ps1 -Validate
```

Arranque con build Android debug:

```powershell
.\CERO.ps1 -AndroidDebug
```

Arranque con bundle release firmado:

```powershell
.\CERO.ps1 -AndroidBundle
```

Solo web:

```bat
LEVANTAR_WEB.bat
```

Build Android debug:

```powershell
npm run android:debug
```

Build Android release bundle:

```powershell
npm run android:bundle
```

QA visual mobile:

```powershell
npm run qa:visual:mobile -- http://127.0.0.1:5173
```

Crear o reparar AVD QA/CI:

```powershell
npm run android:setup-avd
```

Smoke Android:

```powershell
npm run android:smoke
```
