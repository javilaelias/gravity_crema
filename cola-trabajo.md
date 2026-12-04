# Cola de trabajo — gravity_crema

<!-- CONTRATO DE CIERRE — lo lee run-rollout.ps1 con un regex, no es decorativo.
     El ítem nace `- [ ]`. Al cerrarse, la MISMA línea pasa a `- [x]` con el resumen del cierre
     (cambiar `- [ ]` por `- [x]`).
     NO borres el checkbox, NO reescribas el ítem como prosa (un `- **MB6 …** — CERRADO` rompe
     el archivo) y NO lo muevas de sección. Si el detalle no entra en una línea, dejalo
     INDENTADO debajo del ítem; la narrativa larga va a ESTADO_PROYECTO.md, no acá.
     Por qué: el driver decide si la iteración avanzó contando `- [x]` y `- [ ]` al inicio de
     línea. Un ítem cerrado en prosa es, para el driver, un ítem que NO se cerró.  -->

## Reglas del proyecto (valen para todos los ítems)

- **Plan pre-aprobado** por concilio en pasada única (profundidad 5, 2026-12-04, APROBADO CON CAMBIOS ya
  aplicados): `openspec/changes/plan-v1-0-0/concilio.md`. Los ítems no repiten concilio salvo que se desvíen
  (archivo, contrato o stack fuera de lo aprobado). El plan completo y los cambios del concilio están en
  `openspec/changes/plan-v1-0-0/proposal.md` (§2 especificaciones, §6 cambios); lee solo la parte de tu ítem.
- Rutas prohibidas: android/keystores/, .tools/
- **Producto:** gravitU, juego tipo 2048 con 12 fichas futboleras crema. Vite 6 + React 18 + TypeScript +
  Capacitor 7 (web/PWA + Android). Solo `localStorage`; sin backend, red, cuentas, anuncios ni analytics externo.
- **Se conserva:** motor `src/game` y sus tests (no se toca), reducer, claves `gravity-crema-*` (no se
  renombran; todo campo nuevo con default para que partidas, stats y logros guardados sigan cargando), PWA,
  plugins Capacitor, appId `com.gravitycrema.oncecrema`, scripts `android:*` y `qa:visual:mobile`.
- **Sin dependencias nuevas** (i18n es módulo propio `src/i18n/`); si un ítem cree necesitar una, es desvío.
- **Marca:** paleta crema/guinda; SIN escudo, nombre oficial ni "la U"/"Universitario" en app, tienda o
  políticas. El nombre `gravitU` no se traduce.
- **Estándar UI:** ES/EN con default ES explícito (no `navigator.language`); tema claro/oscuro por tokens
  `[data-theme]`; movimiento < 300 ms (modal ≤ 500) y respeto de `prefers-reduced-motion`.
- **Tests:** Vitest en entorno node (sin jsdom): lógica pura con almacenamiento inyectable. Cada ítem añade
  los suyos. Tras cada ítem: `npm run typecheck`, `npm run test` y `npm run build` verdes, y `dist/` limpio de
  `qa_force_game_over` / `VITE_ENABLE_QA_HOOKS`.
- **Ítems de UI:** smoke ES/EN + claro/oscuro + reduce-motion (juvinqa Nivel 2) y decir en el cierre el flujo
  manejado. Si el ítem mueve botones de la barra superior, recalibra en el mismo cambio las coordenadas de
  `scripts/android-smoke-test.mjs:411-437` y lo anota.
- **Android:** el agente no genera ni toca llaves (firmado = `[manual]`). `adb` siempre contra el AVD
  (`-s emulator-*`, AVD `GravityCrema_API35_CI`), nunca un teléfono conectado.
- **Datos del dueño:** titular y correo de contacto nunca se inventan: marcador `CONTACTO_PENDIENTE` y fila
  en `PENDIENTES-USUARIO.md`.
- **Reversa:** un commit por ítem (`git revert`). Idioma y tema caen a ES / sistema si la preferencia se corrompe.
- **Puerta de salida** según el `Riesgo:` del ítem (G5 es `novedoso`: `/code-review high`).
- **Fuera de alcance:** AdMob y analytics externo; reto diario, ranking, backend; hook `postMessage` real y
  despliegue; iOS; subir a Play; temas de otros equipos; cambiar el appId.

## Ítems (un ítem = un cambio OpenSpec)

- [x] G1: i18n base y pantallas de juego — `src/i18n/` (`es.ts`, `en.ts`, `t(key, params)` tipado), preferencia `language`, selector (Ajustes + barra), `<html lang>`; migrar App, SettingsModal, HowToPlayModal, OnboardingOverlay, TutorialStory, GameOverModal. Riesgo: mecánico — estándar de fábrica ya aprobado, sin contrato externo. - cerrado 2026-12-04: G1 i18n base ES/EN — src/i18n tipado, language en preferencias (default ES, storage inyectable), selector barra+Ajustes, <html lang>, 6 pantallas migradas, testids y qa-visual v3
      Wiring: `language` en `UserPreferences` (`src/app/persistence.ts:13`), tolerante a ausente con el mismo
      patrón del cargador (`:60-83`). Ese cargador hoy devuelve el objeto `defaultPreferences` compartido
      (`:64`, `:81`): devolver copia. Introducir aquí el almacenamiento inyectable (parámetro con default
      `window.localStorage`); lo reusan G3 y G6. Cambio sin recarga. Referencia de forma (solo lectura):
      `D:\MV\konversiones\src\i18n`.
      Scripts de QA: añadir `data-testid` estables a barra superior, pestañas de vista y botón del onboarding;
      en `scripts/qa-visual-mobile.mjs` usar la clave `gravity-crema-onboarding-v3` (línea 34 usa `v1`) y
      selectores por `data-testid` (líneas 88-90 y 112-114 buscan texto en español).
      Barra superior: ya tiene 3 botones (`App.tsx:477-493`). El selector de idioma debe caber en 360 px sin
      desborde (ancho medido y citado); si no cabe, control compacto. Ajustes lo tiene siempre.
      Aceptación: sin literal en español en esos archivos (grep); ES↔EN sin recarga y persistente; default ES
      con `localStorage` vacío aunque el navegador sea inglés; preferencias antiguas cargan; test de paridad de
      claves ES/EN; `qa:visual:mobile` corre; typecheck+test+build verdes.
      QA: juvinqa APROBADO
- [x] G2: i18n del resto — CollectionScreen, StatsScreen, AchievementsScreen/Toast, `localAchievements.ts`, fichas (labels por `key`), texto de compartir, `Intl` según idioma en todos los `toLocaleString`, fix `VITE_SHARE_URL`. Riesgo: mecánico. - cerrado 2026-12-04: G2 i18n de Álbum/Stats/Logros/toast/fichas por key (glosario EN en design.md), Intl según idioma, analytics con key, compartir con VITE_SHARE_URL (sin URL si falta) y .env.example; manifest y meta description quedan en ES.
      Wiring: `toLocaleString("es-PE")` fijo en `App.tsx:352,510,514`, `GameOverModal.tsx:47,55` y
      `StatsScreen.tsx:18`. Labels de fichas hoy en `src/content/onceCremaSafe.json` (`label`, `shortLabel`):
      pasan a claves i18n por `key`; glosario EN de las 12 fichas en el `design.md` del cambio (no traducción
      literal). `label` y `highest_label` de `src/services/analytics.ts:34,49` pasan a `key` (stats y logros
      guardan rank/key, no texto).
      Compartir: el fallo está en `App.tsx:358` (`url: window.location.href`, en Android `https://localhost/`).
      Usar `import.meta.env.VITE_SHARE_URL`; si falta, no mandar URL (`url` opcional en `SharePayload` de
      `src/services/share.ts`). Añadir `.env.example` con la variable comentada.
      `manifest.webmanifest` y la meta description de `index.html` quedan en ES (idioma por defecto); decirlo
      en el cierre.
      Aceptación: app entera en EN sin restos en ES (4 vistas + onboarding + game over); texto compartido en
      el idioma activo y sin `localhost`; stats y logros previos siguen leyéndose; tests de paridad y de `share`.
      QA: juvinqa APROBADO
- [x] G3: tema claro/oscuro — tokens por `[data-theme]`, colores de ficha por tema, preferencia `theme`, toggle Sistema/Claro/Oscuro (Ajustes + barra), anti-parpadeo, `theme-color`/`color-scheme`/`StatusBar`. Riesgo: mecánico. - cerrado 2026-12-04: G3 tema Sistema/Claro/Oscuro (tokens `[data-theme]`, fichas `data-tile`, anti-parpadeo, theme-color/StatusBar), AA medido en 12 fichas y ambos temas; cambio archivado `2026-12-04-g3-tema-claro-oscuro`.
      Wiring: tokens actuales en `:root` de `src/style.css:1-12`. Las fichas reciben el color inline desde el
      JSON (`TileView.tsx:20-21`, `level.color`/`level.textColor`): pasar a `data-tile={level.key}` + tokens
      `--tile-<key>-bg/-fg` por tema. Función `applyTheme` que actualiza `data-theme`, `meta[name=theme-color]`
      y `StatusBar` (`src/services/nativeChrome.ts:11` fija `#5b1020`), llamada al cambiar la preferencia.
      Atributo puesto por script inline en `index.html` antes de montar React. El splash nativo Android queda
      guinda único. Default = `prefers-color-scheme`; `theme` en `UserPreferences`, tolerante a ausente.
      Son 12 fichas (rank 0-11). `eterno` (`#171717`) y `gloria-maxima` (`#050505`) necesitan borde o relieve
      sobre el tablero oscuro. Misma regla de 360 px que G1 para el control de la barra.
      Aceptación: default = sistema; toggle prevalece y persiste; sin parpadeo al recargar en oscuro;
      contraste AA en las 12 fichas y en ambos temas (medido y citado); capturas 360/412 px de juego y
      colección en ambos temas.
      QA: juvinqa APROBADO
- [x] G4: movimiento y reduce-motion — transiciones en modales/pestañas/toasts, feedback `:active` donde falte, splash y loader correctos con reduce-motion. Riesgo: mecánico. - cerrado 2026-12-04: G4 movimiento y reduce-motion — modales (fondo 160 ms, panel 200 ms), pestañas 150 ms, `:active` scale 0.97; reduce-motion corta transition, repeticiones, escala y loader (barra fija); swipe intacto (115 ms); test `src/ui/motion.test.ts`. Riesgo: mecánico.
      Wiring: la regla global de `src/style.css:1554-1560` solo fuerza `animation-duration: 1ms`; no cubre
      `transition` (`:379`, `:1189`, `:1202`) y deja el loader `splash-load` (`:128`, 980 ms infinito)
      parpadeando. Revisar `pop-in`, `toast-in`, `splash-in`. Skill `emil-design-eng`. Nada decorativo ni en
      acciones repetidas (el swipe no se anima de más).
      Aceptación: tabla de transiciones con duración (todas < 300 ms, modal ≤ 500); con reduce-motion emulado
      sin desplazamiento ni escala y sin parpadeo del loader; el swipe responde sin retraso.
      QA: juvinqa APROBADO
- [x] G5: marca final — icono (any + maskable) y splash finales en vector, regenerar iconos web/PWA/Android (`npm run android:assets`), `AppSplash` con la marca final (adapta al tema), favicon y manifest. Riesgo: novedoso — dirección visual nueva. - cerrado 2026-12-04: G5 marca final — símbolo sin letras (pelota sobre fichas) en icono, maskable, favicon y `BrandMark`, splash por tema (web y nativo con `-night`), iconos y mipmaps regenerados, SW v2 con `cache: "reload"`, M4 en PENDIENTES-USUARIO.md.
      Wiring: el "gU" temporal está en `public/favicon.svg`, `public/icons/app-icon.svg`,
      `public/icons/maskable-icon.svg` y `AppSplash` (`src/ui/App.tsx:54-58`); `scripts/generate-android-assets.mjs`
      los lee con `sharp`. Subir `CACHE_NAME` en `public/sw.js:1`: sirve cache-first los archivos sin hash y,
      sin eso, la PWA instalada sigue mostrando el icono viejo. Sin escudo ni nombre del club.
      Aceptación: sin "gU" temporal (grep); iconos 192/512/maskable y mipmaps regenerados; zona segura del
      maskable verificada; capturas de icono y splash. La aprobación final es M4 (provisional seguro: lo
      generado; fila en `PENDIENTES-USUARIO.md`).
      QA: juvinqa APROBADO
      npm run test → 75 passed; npm run build → ok; grep "gU" en src/public → solo el patrón del test; dist sin QA hooks
- [x] G6: privacidad y datos — `docs/PRIVACY.md` y `public/privacy.html` (ES/EN, BORRADOR) con el inventario real; sección "Privacidad" en Ajustes enlazada; "Borrar mis datos". Riesgo: mecánico — sin red, auth ni secretos (si aparece algo de eso, sube a seguridad). - cerrado 2026-12-04: G6 — política ES/EN borrador (docs + privacy.html con tema), Ajustes→Privacidad con enlace y Borrar mis datos (prefijo + cachés + recarga), SW v3 con shell acotado, M3 en PENDIENTES
      Inventario: claves `gravity-crema-save-v1`, `-onboarding-v3`, `-preferences-v1`, `-local-stats-v1`,
      `-local-achievements-v1` + caché del service worker; sin red, cuentas, anuncios ni analytics externo. La
      política dice eso y que, si se añade AdMob/Firebase, se actualiza antes.
      Service worker: `public/sw.js:50` guarda cualquier navegación como `/index.html`, así que abrir
      `/privacy.html` pisaría el shell offline. Cachear el shell solo si la ruta es `/` o `/index.html`,
      añadir `privacy.html` a `APP_SHELL` y subir `CACHE_NAME`. `privacy.html` usa el mismo script
      anti-parpadeo de tema que `index.html`.
      Borrar mis datos: confirmación; borra por prefijo `gravity-crema-` (cubre claves viejas `-onboarding-v1/-v2`)
      y la caché del SW; luego recarga (si no, `persistGame` reescribe la partida).
      Contacto: `CONTACTO_PENDIENTE` + fila en `PENDIENTES-USUARIO.md` (M3).
      Aceptación: la política coincide con un grep de `localStorage`/`fetch`/plugins (sin datos omitidos ni
      fantasma); borrar datos deja cero claves `gravity-crema-*` (test con almacenamiento inyectable) y la app
      arranca limpia; `privacy.html` entra al build y respeta el tema.
      QA: juvinqa APROBADO
- [x] G7: enganche futuro a CremayGuinda (SOLO documentación, sin código) — `docs/INTEGRACION-CREMAYGUINDA.md`. Riesgo: pequeño (docs). - cerrado 2026-12-04: G7 hecho — `docs/INTEGRACION-CREMAYGUINDA.md` con contrato GAME_READY/GAME_COMPLETE/USER_INFO según el receptor real, cambios futuros con archivo:línea, 8 correcciones a INSTRUCCIONES.md y veredicto APARTE; sin cambios en src/, public/ ni vite.config.ts.
      Contenido: contrato `GAME_READY`/`GAME_COMPLETE` (score = `game.score`; el `gameId` lo asigna
      CremayGuinda), `USER_INFO`; archivos a cambiar (efecto de fin de partida en `App.tsx`, `main.tsx`, `base`
      en `vite.config.ts`; `sw.js` y manifest con rutas `/` que rompen bajo subruta); `targetOrigin` exacto (NO
      `'*'` como trae `D:\MV\CremayGuinda\integracion-juegos\gravity-crema\INSTRUCCIONES.md`, que se lee pero
      no se modifica); no emitir si `window.parent === window`; invitado sin ranking. Veredicto: gravity-crema
      sigue APARTE en v1.0.0; login/ranking único se hace después en CremayGuinda.
      Aceptación: lista cada cambio futuro con archivo y línea, el contrato y las correcciones señaladas;
      ningún archivo de `src/` ni `vite.config.ts` cambia.
      QA: juvinqa APROBADO
- [x] G8: portabilidad y matriz de QA visual — `qa-visual-mobile.mjs` recorre idioma × tema × 360/412 px × 4 vistas, detecta desbordes de texto en EN y guarda capturas en `qa/mobile-visual`; limpieza de `qa/`. Riesgo: mecánico. - cerrado 2026-12-04: G8 — matriz QA visual es/en × claro/oscuro × 360/412 × onboarding + 4 vistas con detector de desbordes (0 en 40 capturas); desbordes a 360 px corregidos en CSS; qa/ versiona solo lo declarado (51 archivos fuera del índice); npm ci + typecheck + test + build sin .tools/
      La clave de onboarding y los selectores ya se corrigieron en G1: aquí solo se amplía la matriz.
      Limpieza: `git rm --cached` de logcat/ANR/XML/PNG sueltos de `qa/` (hoy 44 archivos versionados) +
      `.gitignore` de lo generado. `npm ci` + typecheck + test + build deben funcionar sin `.tools/`.
      Aceptación: el script corre y reporta 0 desbordes; `git ls-files qa` lista solo lo declarado; mismos
      comandos válidos en esta PC y en la del cuarto (`D:\MV\gravity_crema`).
      QA: juvinqa APROBADO
      `node scripts/qa-visual-mobile.mjs` → "40 capturas en qa/mobile-visual; desbordes: 0"
      `git ls-files qa` → qa/README.md, qa/g5-marca/sheet.mjs, qa/g5-marca/splash.mjs
      `npm run test` → Tests 85 passed (85)
- [x] G9: ficha de tienda — `docs/PLAY-STORE.md` ES/EN: título, descripciones corta/larga, categoría, clasificación, "Seguridad de los datos" (coherente con G6); capturas y gráficos en `store/`. Riesgo: pequeño — docs y assets generados. - cerrado 2026-12-04: G9 ficha de tienda — `docs/PLAY-STORE.md` ES/EN borrador (título 25/24 de 30, corta 73/73 de 80, larga ≤ 962 de 4000; categoría, IARC previsto, Data safety coherente con G6) y `store/` con 16 capturas 1080×1920, icono 512 y gráfico 1024×500 RGB (`npm run store:assets`). Riesgo: pequeño.
      Assets: capturas 1080×1920 por Playwright en ES y EN (claro/oscuro), icono 512 y gráfico 1024×500.
      Textos BORRADOR hasta M3.
      Aceptación: textos dentro de límites de Play (30/80/4000) con conteo citado; ≥ 4 capturas por idioma;
      nada menciona al club.
      QA: juvinqa APROBADO
- [x] G10: v1.0.0 Android — `versionName 1.0.0`/`versionCode 3` (`android/app/build.gradle:18-19`, hoy `0.1.0`/`2`), `package.json` 1.0.0, `android:sync`, `android:debug`, `android:smoke` (`build:qa`, AVD `GravityCrema_API35_CI`). Riesgo: mecánico. - cerrado 2026-12-04: G10 v1.0.0 Android — versionName 1.0.0/versionCode 3, gravitU-debug.apk, smoke verde ES/EN (selector de idioma, adb -s emulator-*), coordenadas validadas sin recalibrar; scripts de build con `.\gradlew.bat` y JDK 21 autodetectado.
      Validar y, si hace falta, recalibrar las coordenadas de `scripts/android-smoke-test.mjs:411-437` tras
      los cambios de barra de G1/G3. El smoke en EN cambia el idioma tocando el selector (sin hook QA nuevo
      en el build normal). Sin AAB firmado: eso es M1.
      Aceptación: `gravitU-debug.apk` generado; smoke verde en ES y EN con capturas nuevas; `dist/` normal sin
      `qa_force_game_over`.
      QA: juvinqa APROBADO
      npm run android:smoke → exit 0 (ES + EN, 15 capturas qa/android-smoke-*.png)
      npm run test → 85 passed; grep qa_force_game_over dist/ → sin hits
- [ ] M1 [manual]: firmar el AAB v1.0.0 — decidido 2026-12-03: la keystore original no existe y nunca se publicó; crear una nueva con `npm run android:release-key`, respaldarla fuera del repo (y en Drive); `npm run android:bundle` + `jarsigner -verify`. Provisional: v1.0.0 cierra con el APK debug.
      ⏸ bloqueado 2026-12-04 #2e421d: [humano] crear keystore con npm run android:release-key, respaldarla en Drive, luego android:bundle + jarsigner -verify
- [ ] M2 [manual]: probar la APK en teléfono físico (swipe, compartir, vibración, ES/EN, tema, reduce-motion del sistema).
      ⏸ bloqueado 2026-12-04 #069386: [humano] probar la APK debug v1.0.0 en un teléfono físico (swipe, compartir, vibración, ES/EN, tema, reduce-motion) y marcar M2 o reportar fallos
- [ ] M3 [manual]: revisar la política, definir titular y correo (reemplaza `CONTACTO_PENDIENTE`) y publicarla en URL pública (Play la exige). Provisional: `privacy.html` dentro de la app.
      ⏸ bloqueado 2026-12-04 #aab286: [humano] definir titular y correo de contacto y publicar privacy.html en una URL pública
- [ ] M4 [manual]: aprobar o reemplazar icono y splash de G5 (`public/icons/app-icon.svg`, `maskable-icon.svg`, luego `npm run android:assets`).
      ⏸ bloqueado 2026-12-04 #03cb5a: [humano] aprobar o reemplazar icono y splash de G5 (public/icons/app-icon.svg y maskable-icon.svg) y correr npm run android:assets

## Lanzador (run.bat)

- [x] Lanzador run.bat: `run.bat` en la raiz que levanta la app completa: BD (docker compose, espera - cerrado 2026-12-04: run.bat llama a LEVANTAR_WEB.bat en su ventana, espera el 5173 y abre el navegador; .gitattributes LF y CERO -Validate con throw; casillas de release en ESTADO
      a que este sana), backend y frontend, cada uno en su ventana, y abre el navegador; solo las
      piezas que existan. Si ya hay un lanzador que lo hace (`run_project.bat`, `levantar.bat`...),
      `run.bat` solo lo llama. Sin nada que levantar en la PC (app solo movil): lanza lo que exista
      (ej. `flutter run -d chrome`) o el item cierra con `N/A: <motivo>` sin crear archivo. Nunca
      destructivo: sin `down -v`, seeds ni reset de BD. `pause` solo ante error. Si el puerto de
      la BD esta ocupado, lo dice y no mata nada. Mecanico: concilio de 2, `/code-review low`.
      Evidencia: correrlo, citar las URLs que respondieron (o lo que se vio) y detener despues solo
      lo que levanto la prueba.
      Aquí: no hay BD ni backend; ya existe `LEVANTAR_WEB.bat` (Vite en `http://127.0.0.1:5173`), así que `run.bat` solo lo llama.
      QA: juvinqa APROBADO
      cmd /c run.bat → "Listo: http://127.0.0.1:5173", HTTP 200 <title>gravitU
      2ª corrida → "El puerto 5173 ya esta en uso", exit 0; taskkill /T solo del árbol LEVANTAR_WEB → puerto libre
      CERO.ps1 -Validate -NoWeb en clon limpio → npm ci, 85/85 tests, build, exit 0

## Notas de cierre

Parámetros de `cerrar-proyecto.ps1` (no hay `mv.json`; se crea al cerrar):

`-Proyecto gravity_crema -Fabrica JuvinFactory -Ambito comercial -Estado v1_0 -Despliegue local -Descripcion "gravitU: puzzle casual tipo 2048 con fichas futboleras crema, web/PWA y Android, ES/EN, tema claro/oscuro, sin backend" -Mensaje "gravity-crema v1.0.0"`

Ámbito `comercial` confirmado el 2026-12-03. `-Despliegue local` porque no hay servidor propio (web estática + APK); cambiar a `vercel`/`coolify` solo si se publica la web.
