Riesgo: novedoso — plan externo completo a v1.0.0: marca nueva (icono/splash), política de datos y primer i18n/tema del proyecto.

> Plan externo traído vía `/nuevo-rollout` (2026-12-04). Concilio en pasada única (punto 3a): ver `concilio.md` en esta carpeta.

# gravitU (gravity-crema) — plan a v1.0.0

## 1. Contexto y objetivo

gravitU: juego casual tipo 2048 con fichas futboleras crema (Hincha, Socio, Canterano…), tutorial, colección, logros y stats locales, compartir. Vite 6 + React 18 + TypeScript + Capacitor 7 (web/PWA + Android), solo `localStorage`, sin backend, un único commit. `ESTADO_PROYECTO.md` es de 2026-05-26 y arrastra notas de otra herramienta (MCP/Codex, rutas `E:\`): compáctalo (< ~12 KB).

**Terminado = v1.0.0 cuando:** UI en ES y EN (default ES) con selector; tema claro/oscuro con toggle persistente; movimiento sobrio con reduce-motion; icono/splash finales (sin el "gU" temporal); política de privacidad ES/EN en la app y el repo + "borrar mis datos"; ficha de tienda lista en el repo; `versionName 1.0.0`, APK debug y smoke verdes; `typecheck`/`test`/`build` verdes; enganche con CremayGuinda documentado, sin implementar. AAB firmado, teléfono físico y URL pública de privacidad son `[manual]`.

**Familia:** la familia se integrará alrededor de CremayGuinda (absorbe garra-cremu y merge-crema). Veredicto de integración (a escribir en la propuesta): gravity-crema sigue APARTE en v1.0.0 (ya está terminada); login/ranking único se hace después en CremayGuinda.

## 2. Especificaciones técnicas

- **Se conserva:** motor `src/game` y sus tests, reducer, claves `gravity-crema-*` (partidas y stats existentes no se pierden: todo campo nuevo con default), PWA, plugins Capacitor (haptics, share, splash-screen, status-bar), appId `com.gravitycrema.oncecrema` (nunca publicado; cambiarlo = dato a confirmar, por defecto se conserva), scripts `android:*` y `qa:visual:mobile`.
- **i18n:** ES/EN, **default ES explícito** (no `navigator.language`). Módulo propio tipado `src/i18n/` (`es.ts`, `en.ts`, `t(key, params)`), sin librería salvo que el concilio la pida. Selector en Ajustes y barra superior, persistente (`language` en `UserPreferences`, tolerante a ausente), sin recarga, `<html lang>`, `Intl` según idioma (hoy `es-PE` fijo). Textos fijos hoy: `src/ui/*`, `localAchievements.ts`, labels de fichas en `onceCremaSafe.json` (pasar a claves por `key`), `index.html`. El nombre `gravitU` no se traduce. Analytics/stats guardan la `key` de la ficha, no texto traducido.
- **Tema:** claro/oscuro, default `prefers-color-scheme`, toggle Sistema/Claro/Oscuro en Ajustes y barra superior, persistente y prevalece sobre el sistema (`theme`). Tokens CSS bajo `[data-theme]` (los colores de ficha hoy están en el JSON); atributo puesto antes de montar React (sin parpadeo); `color-scheme`, `theme-color` y `StatusBar` siguen el tema.
- **Movimiento** (skill `emil-design-eng`): < 300 ms en UI (modal hasta 500), feedback al tocar, nada decorativo ni en acciones repetidas. Con `prefers-reduced-motion` sin movimiento no esencial (hoy hay una regla global `animation-duration: 1ms`: revisa loader del splash, `pop-in`, `toast-in`, `splash-in`).
- **Marca:** paleta crema/guinda actual; SIN escudo, nombre oficial ni "la U"/"Universitario" en app, tienda o políticas (hoy no aparecen). Icono (any + maskable) y splash finales reemplazan el "gU" en `public/icons/*.svg`, favicon, manifest, `generate-android-assets.mjs` y `AppSplash`.
- **Privacidad:** todo local (claves `gravity-crema-save-v1`, `-onboarding-v3`, `-preferences-v1`, `-local-stats-v1`, `-local-achievements-v1` + caché del service worker); sin red, cuentas, anuncios ni analytics externo. La política dice eso y que si se añade AdMob/Firebase se actualiza antes. **Fix:** compartir usa `window.location.href` (en Android = `https://localhost/`): usar `VITE_SHARE_URL`; si falta, no mandar URL. Titular y correo de contacto: los entrega el dueño en el chat al ejecutar G6; mientras, marcador `CONTACTO_PENDIENTE`. Nunca inventarlos.
- **Android:** `versionName 1.0.0`, `versionCode 3` (el 2 fue el 0.1.0 de prueba). La keystore NO está en este repo ni en esta PC (vivía en otro equipo; `android/keystores/` y `keystore.properties` son secretos ignorados): el agente no genera ni toca llaves; el firmado es `[manual]`.
- **Tests:** Vitest en entorno node (sin jsdom): lógica pura con almacenamiento inyectable. Cada ítem añade los suyos. `npm run build` debe seguir limpio de `qa_force_game_over`/`VITE_ENABLE_QA_HOOKS`.

## 3. Cola (un ítem = un cambio OpenSpec)

- [ ] G1: i18n base y pantallas de juego — `src/i18n/`, preferencia `language`, selector (Ajustes + barra), `<html lang>`; migrar App, SettingsModal, HowToPlayModal, OnboardingOverlay, TutorialStory, GameOverModal. Riesgo: mecánico — estándar de fábrica ya aprobado, sin contrato externo.
      Aceptación: sin literal en español en esos archivos (grep); ES↔EN sin recarga y persistente; default ES con `localStorage` vacío aunque el navegador sea inglés; preferencias antiguas cargan; test de paridad de claves; typecheck+test+build verdes.
- [ ] G2: i18n del resto — CollectionScreen, StatsScreen, AchievementsScreen/Toast, `localAchievements.ts`, fichas (labels por `key`), texto de compartir, `Intl` en todos los `toLocaleString`, fix `VITE_SHARE_URL`. Riesgo: mecánico.
      Aceptación: app entera en EN sin restos en ES (4 vistas + onboarding + game over); texto compartido en el idioma activo y sin `localhost`; stats y logros previos siguen leyéndose; tests de paridad y de `share`.
- [ ] G3: tema claro/oscuro — tokens por `[data-theme]`, colores de ficha por tema, preferencia `theme`, toggle, anti-parpadeo, `theme-color`/`color-scheme`/`StatusBar`. Riesgo: mecánico.
      Aceptación: default = sistema; toggle prevalece y persiste; sin parpadeo al recargar en oscuro; contraste AA en las 11 fichas (medido y citado); capturas 360/412 px de juego y colección en ambos temas.
- [ ] G4: movimiento y reduce-motion — transiciones en modales/pestañas/toasts, feedback al tocar, splash y loader correctos con reduce-motion. Riesgo: mecánico.
      Aceptación: tabla de transiciones con duración (todas < 300 ms, modal ≤ 500); con reduce-motion emulado sin desplazamiento ni escala y sin parpadeo del loader; el swipe responde sin retraso.
- [ ] G5: marca final — icono y splash finales en vector, regenerar iconos web/PWA/Android (`npm run android:assets`), `AppSplash` con la marca final (adapta al tema), favicon y manifest. Riesgo: novedoso — dirección visual nueva.
      Aceptación: sin "gU" temporal (grep); iconos 192/512/maskable y mipmaps regenerados; zona segura del maskable verificada; capturas de icono y splash. La aprobación final es M4 (provisional seguro: lo generado).
- [ ] G6: privacidad y datos — `docs/PRIVACY.md` y `public/privacy.html` (ES/EN, BORRADOR) con el inventario real; sección "Privacidad" en Ajustes enlazada; "Borrar mis datos" (confirmación, limpia las claves `gravity-crema-*`, reinicia); `CONTACTO_PENDIENTE` y fila en `PENDIENTES-USUARIO.md` (M3). Riesgo: mecánico — sin red, auth ni secretos (si aparece algo de eso, sube a seguridad).
      Aceptación: la política coincide con un grep de `localStorage`/`fetch`/plugins (sin datos omitidos ni fantasma); borrar datos deja cero claves `gravity-crema-*` (test con almacenamiento inyectable) y la app arranca limpia; `privacy.html` entra al build y respeta el tema.
- [ ] G7: enganche futuro a CremayGuinda (SOLO documentación, sin código) — `docs/INTEGRACION-CREMAYGUINDA.md`: contrato `GAME_READY`/`GAME_COMPLETE` (score = `game.score`; el `gameId` lo asigna CremayGuinda), `USER_INFO`, archivos a cambiar (efecto de fin de partida en App.tsx, main.tsx, `base` en `vite.config.ts`; `sw.js` y manifest con rutas `/` que rompen bajo subruta), `targetOrigin` exacto (NO `'*'` como trae `D:\MV\CremayGuinda\integracion-juegos\gravity-crema\INSTRUCCIONES.md`), no emitir si `window.parent === window`, invitado sin ranking. Riesgo: pequeño (docs).
      Aceptación: lista cada cambio futuro con archivo y línea, el contrato y las correcciones señaladas; ningún archivo de `src/` ni `vite.config.ts` cambia.
- [ ] G8: portabilidad y matriz de QA visual — `qa-visual-mobile.mjs` (usa la clave de onboarding `v1`, vieja) recorre idioma × tema × 360/412 px × 4 vistas, detecta desbordes de texto en EN y guarda capturas en `qa/mobile-visual`; `git rm --cached` de logcat/ANR/XML/PNG sueltos de `qa/` + `.gitignore` de lo generado; `npm ci` + typecheck + test + build sin `.tools/`. Riesgo: mecánico.
      Aceptación: el script corre y reporta 0 desbordes; `git ls-files qa` lista solo lo declarado; mismos comandos válidos en esta PC y en la del cuarto (`D:\MV\gravity_crema`).
- [ ] G9: ficha de tienda — `docs/PLAY-STORE.md` ES/EN: título, descripciones corta/larga, categoría, clasificación, "Seguridad de los datos" (coherente con G6); capturas 1080×1920 por Playwright en ES y EN (claro/oscuro) en `store/`, icono 512 y gráfico 1024×500. Riesgo: pequeño — docs y assets generados.
      Aceptación: textos dentro de límites de Play (30/80/4000) con conteo citado; ≥ 4 capturas por idioma; nada menciona al club.
- [ ] G10: v1.0.0 Android — `versionName 1.0.0`/`versionCode 3`, `package.json` 1.0.0, `android:sync`, `android:debug`, `android:smoke` (`build:qa`, AVD `GravityCrema_API35_CI`). Riesgo: mecánico.
      Aceptación: `gravitU-debug.apk` generado; smoke verde en ES y EN con capturas nuevas; `dist/` normal sin `qa_force_game_over`.
- [ ] M1 [manual]: firmar el AAB v1.0.0 — decidido 2026-12-03: la keystore original no existe y nunca se publicó; crear una nueva con `npm run android:release-key`, respaldarla fuera del repo (y en Drive); `npm run android:bundle` + `jarsigner -verify`. Provisional: v1.0.0 cierra con el APK debug.
- [ ] M2 [manual]: probar la APK en teléfono físico (swipe, compartir, vibración, ES/EN, tema, reduce-motion del sistema).
- [ ] M3 [manual]: revisar la política, definir titular y correo (reemplaza `CONTACTO_PENDIENTE`) y publicarla en URL pública (Play la exige). Provisional: `privacy.html` dentro de la app.
- [ ] M4 [manual]: aprobar o reemplazar icono y splash de G5 (`public/icons/app-icon.svg`, `maskable-icon.svg`, luego `npm run android:assets`).

## Lanzador (run.bat)

- [ ] Lanzador run.bat: `run.bat` en la raiz que levanta la app completa: BD (docker compose, espera
      a que este sana), backend y frontend, cada uno en su ventana, y abre el navegador; solo las
      piezas que existan. Si ya hay un lanzador que lo hace (`run_project.bat`, `levantar.bat`...),
      `run.bat` solo lo llama. Sin nada que levantar en la PC (app solo movil): lanza lo que exista
      (ej. `flutter run -d chrome`) o el item cierra con `N/A: <motivo>` sin crear archivo. Nunca
      destructivo: sin `down -v`, seeds ni reset de BD. `pause` solo ante error. Si el puerto de
      la BD esta ocupado, lo dice y no mata nada. Mecanico: concilio de 2, `/code-review low`.
      Evidencia: correrlo, citar las URLs que respondieron (o lo que se vio) y detener despues solo
      lo que levanto la prueba.
      Aquí: no hay BD ni backend; ya existe `LEVANTAR_WEB.bat` (Vite en `http://127.0.0.1:5173`), así que `run.bat` solo lo llama.

## 4. Criterios globales, fuera de alcance, riesgos

- Tras cada ítem: `typecheck`, `test`, `build` verdes; partidas/stats/logros guardados antes siguen cargando. Todo ítem de UI: smoke ES/EN + claro/oscuro + reduce-motion (juvinqa Nivel 2) y el flujo manejado dicho en el cierre. Puerta de salida según `Riesgo:` (G5 `high`). Sin secretos en git; cabecera: `Rutas prohibidas: android/keystores/, .tools/`.
- **Fuera de alcance:** AdMob y analytics externo; reto diario, ranking, backend; hook `postMessage` real y despliegue en Contabo; iOS; subir a Play; temas de otros equipos; tocar el motor; cambiar el appId.
- **Riesgos y reversa:** "crema" evoca al club (sin escudo ni nombre; ante reclamo solo cambia texto/icono); textos de tienda y política son borrador hasta M3; no renombrar claves `gravity-crema-*`. Un commit por ítem (`git revert`); idioma y tema caen a ES / sistema si la preferencia se corrompe.

## 5. Parámetros de cierre (`cerrar-proyecto.ps1`)

`-Proyecto gravity_crema -Fabrica JuvinFactory -Ambito comercial -Estado v1_0 -Despliegue local -Descripcion "gravitU: puzzle casual tipo 2048 con fichas futboleras crema, web/PWA y Android, ES/EN, tema claro/oscuro, sin backend" -Mensaje "gravity-crema v1.0.0"`

Ámbito `comercial` confirmado el 2026-12-03 (no hay `mv.json`; se crea al cerrar). `-Despliegue local` porque no hay servidor propio (web estática + APK); cambiar a `vercel`/`coolify` solo si se publica la web.

## 6. Cambios del concilio (2026-12-04, aplicados; prevalecen sobre lo anterior si hay conflicto)

Detalle y evidencia en `concilio.md` de esta carpeta. Resumen por ítem:

- **G1:** copia de `defaultPreferences`; almacenamiento inyectable en `persistence.ts` (default `window.localStorage`); `data-testid` estables en barra, pestañas y botón del onboarding; `qa-visual-mobile.mjs` con clave `-onboarding-v3` y selectores por `data-testid`; selector de idioma en la barra solo si cabe en 360 px (medido), y recalibrar `android-smoke-test.mjs:411-437` si la barra cambia.
- **G2:** fix de compartir en `App.tsx:358` con `url` opcional y `.env.example`; analytics con `key` en vez de `label`; glosario EN de las 12 fichas; manifest y meta description quedan en ES.
- **G3:** 12 fichas (no 11), AA en ambos temas, borde/relieve para `eterno` y `gloria-maxima` en oscuro; `data-tile` + tokens `--tile-<key>-bg/-fg`; `applyTheme` (atributo + `theme-color` + `StatusBar`); splash nativo guinda único; misma regla de 360 px y de coordenadas del smoke que G1.
- **G4:** centrado en que reduce-motion cubra también `transition` y el loader; feedback al tocar solo `:active` donde falte.
- **G5:** subir `CACHE_NAME` de `public/sw.js`.
- **G6:** `sw.js` cachea el shell solo en `/` o `/index.html`, `privacy.html` en `APP_SHELL`, `CACHE_NAME` nuevo; borrar datos = prefijo `gravity-crema-` + caché del SW + recarga.
- **G8:** solo amplía la matriz (la corrección del script ya se hizo en G1).
- **G10:** valida las coordenadas del smoke y cambia a EN tocando el selector (sin hook QA nuevo en el build normal).
- **Todos:** `adb` solo contra `-s emulator-*`.
- **Alta:** `ESTADO_PROYECTO.md` compactado al dar de alta.
