# Integración futura de gravitU en CremayGuinda

> **Estado: solo documentación.** Nada de esto está implementado en v1.0.0 y no se implementa en este plan.

## Veredicto

gravity-crema sigue **aparte** en v1.0.0: es una app terminada (web/PWA + Android) que funciona sola, sin
cuentas ni red. El login y el ranking únicos se construyen después en CremayGuinda. Cuando eso exista,
gravitU se embebe en un `iframe` de CremayGuinda con los cambios de este documento, en un cambio OpenSpec
propio (con concilio, porque agrega mensajería entre orígenes).

Fuentes leídas (2026-12-04):

- Receptor real: `D:\MV\CremayGuinda\frontend\app\(main)\games\trivia\[id]\page.tsx` (handler de `message`)
  y `D:\MV\CremayGuinda\frontend\lib\gameUrls.ts` (`gameOrigin`). Este documento sigue al receptor.
- `D:\MV\CremayGuinda\integracion-juegos\gravity-crema\INSTRUCCIONES.md`: se leyó y **no se modifica**.
  Tiene errores; ver «Correcciones».

## Contrato de mensajes

Todos los mensajes van por `postMessage` entre el juego (iframe) y CremayGuinda (ventana padre).

### `GAME_READY` (juego → padre)

```ts
{ type: "GAME_READY" }
```

- Cuándo: una vez, al montar la app.
- Efecto en el padre: pide un ticket de partida (`/games/session/start`) y contesta con `USER_INFO`.

### `GAME_COMPLETE` (juego → padre)

```ts
{
  type: "GAME_COMPLETE",
  score: number,              // game.score, sin fórmula
  data: {
    status: "won" | "lost",
    bestScore: number,        // game.bestScore
    highestKey: string,       // highestLevel.key (id estable, no el texto traducido)
    seed: string,
    moves: number,            // game.moveIndex
  },
}
```

- `score` = `game.score` (número entero). CremayGuinda lo guarda tal cual: `Number(score) || 0`.
- **Sin `gameId`.** El identificador lo asigna CremayGuinda por la ruta (`/games/trivia/4` →
  `game_type: "trivia_4"`); el padre ignora cualquier `gameId` del mensaje. El juego no lo hardcodea.
- Una partida = un ticket: el padre consume el ticket en cada `GAME_COMPLETE` y pide otro. Por eso se emite
  **una sola vez por partida** (ver «Ganar y seguir»).

### `USER_INFO` (padre → juego)

```ts
{ type: "USER_INFO", user: { id?: string, name?: string, token?: string } }
```

- Lo manda el padre en respuesta a `GAME_READY`, con `targetOrigin` exacto (nunca `'*'`).
- gravitU **no lo necesita** para jugar. Si se usa (p. ej. mostrar el nombre), el juego:
  - verifica `event.origin === ORIGEN_PADRE` y `event.source === window.parent` antes de leerlo;
  - **nunca guarda el `token`** (ni en `localStorage` ni en estado persistente) y no lo usa: gravitU no
    llama a ninguna API;
  - con `user` vacío o sin `id` trata al jugador como **invitado**.

### Invitado sin ranking

Sin sesión en CremayGuinda no hay ticket: el padre no guarda la partida (no hay ranking para invitados).
El juego se comporta igual en ambos casos; no muestra ni promete ranking. Fuera del iframe (web suelta,
PWA, Android) nada de esto se activa.

## Reglas de seguridad del lado del juego

1. **`targetOrigin` exacto**, nunca `'*'`: el origen de CremayGuinda se fija en build
   (p. ej. `VITE_CREMAYGUINDA_ORIGIN=https://<dominio>`). Si la variable está vacía, el juego no emite.
2. **No emitir si `window.parent === window`** (no hay iframe) ni en Android nativo
   (`Capacitor.isNativePlatform()`).
3. Los mensajes entrantes se filtran por `event.origin` y `event.source` (como hace el padre).
4. Sin dependencias nuevas: un módulo propio `src/services/hostBridge.ts` con funciones puras y la ventana
   inyectable, para testearlo en Vitest con entorno node (como el resto de servicios).

## Cambios futuros, archivo por archivo

Líneas medidas sobre el commit `d017b8b` (v1.0.0 en curso); verificar antes de editar.

1. **`src/services/hostBridge.ts` (nuevo)**: `isEmbedded()` (`window.parent !== window`, no nativo, origen
   configurado), `postToHost(msg)` con `targetOrigin` exacto, `onHostMessage(cb)` con filtro de origen y
   fuente. Tests en `src/services/hostBridge.test.ts`.
2. **`src/main.tsx:16-22`**: tras `createRoot(...).render(...)` (línea 16), llamar `postToHost({ type:
   "GAME_READY" })` si `isEmbedded()`. Mejor desde un `useEffect(() => ..., [])` en `App` para que el padre
   no conteste antes de que exista el listener.
3. **`src/ui/App.tsx:340-350`** (efecto de fin de partida, el que ya dispara `game_over` en la analítica
   local; el efecto empieza en `App.tsx:287`): en la misma transición `previous.status === "playing" &&
   game.status !== "playing"`, emitir `GAME_COMPLETE`. Usar `game.status`, **no** `presentedStatus`
   (`App.tsx:160-161`), para que el hook de QA `qa_force_game_over` nunca reporte puntajes.
4. **Ganar y seguir** (`App.tsx:457`, `continueAfterWin`): al ganar se puede seguir jugando y perder después;
   emitir en `won` y otra vez en `lost` gastaría dos tickets y el padre mostraría «Esta partida no se pudo
   guardar». Regla: emitir una vez por `seed` (guardar el último `seed` reportado en un `useRef`): al
   perder, o al ganar si el jugador reinicia (`restartGame`, `App.tsx:452`) en vez de seguir. Decisión a
   confirmar en el concilio de la implementación.
5. **`vite.config.ts:4-6`**: `base` **condicional**, no fijo. `base: '/juegos/gravity-crema/'` rompería el
   APK de Capacitor (sirve desde la raíz) y la PWA actual. Propuesta: `base: process.env.GRAVITY_BASE ??
   "/"` y un script `build:cremayguinda` que lo fije; `build` y `android:*` quedan con `/`.
6. **Rutas absolutas que rompen bajo subruta** (todas asumen la raíz `/`):
   - `public/sw.js:3-12` (`APP_SHELL`) y `public/sw.js:52-64` (shell `/` y `/index.html`, fallback
     `/index.html`): derivar las rutas de `self.registration.scope` y subir `CACHE_NAME`.
   - `src/services/pwa.ts:18`: `register("/sw.js")` → `` `${import.meta.env.BASE_URL}sw.js` ``. Dentro del
     iframe conviene **no registrar** el SW (el padre ya cachea; evita un SW huérfano en el dominio de
     CremayGuinda).
   - `public/manifest.webmanifest:5-6` (`start_url`, `scope`) y `:14-32` (iconos): rutas relativas
     (`"./"`, `"icons/..."`), que el navegador resuelve contra la URL del manifest.
   - `src/ui/SettingsModal.tsx:40`: `"/privacy.html"` → `` `${import.meta.env.BASE_URL}privacy.html` ``.
   - `public/privacy.html:9` (favicon) y `:50` (`href="/"` «Volver al juego»): rutas relativas. Vite no
     reescribe los HTML de `public/`.
   - `index.html:5-7` (favicon, manifest, apple-touch-icon): Vite les antepone `base` al compilar;
     comprobarlo en `dist/index.html`.
7. **Almacenamiento**: dentro del iframe `localStorage` queda bajo el origen del juego (no el de
   CremayGuinda), así que las claves `gravity-crema-*` no chocan. Si el juego se sirve desde el **mismo**
   origen que CremayGuinda, comparten `localStorage`: el prefijo lo protege y «Borrar mis datos» solo borra
   `gravity-crema-*`. No cambia ninguna clave.
8. **Política de privacidad** (`docs/PRIVACY.md`, `public/privacy.html`): al integrarse, el juego pasa a
   enviar el puntaje a CremayGuinda; hay que declararlo en el mismo cambio.
9. **Despliegue** (fuera de este plan): servir `dist/` en la subruta con cabeceras que permitan el iframe
   solo desde CremayGuinda (`Content-Security-Policy: frame-ancestors https://<dominio>`).

## Correcciones a `INSTRUCCIONES.md` de CremayGuinda

1. **`targetOrigin: '*'`** en los pasos 1 y 2: incorrecto. Va el origen exacto de CremayGuinda; con `'*'`
   cualquier página que embeba el juego recibe el puntaje.
2. **`gameId: 'trivia_4'`** hardcodeado: sobra. Lo asigna CremayGuinda por la ruta; el padre lo ignora.
3. **`useEffect(..., [game.status])` que emite en `won` y en `lost`**: emite dos veces si se gana y se sigue
   jugando (dos tickets) y vuelve a emitir al re-montar. Va en la transición del efecto existente
   (`App.tsx:340`), una vez por `seed`.
4. **No comprueba `window.parent === window`**: en la PWA o el APK se llamaría `postMessage` sobre la propia
   ventana. Hay que salir antes.
5. **`highestLevel?.label`**: es el texto (se traduce y puede cambiar); usar `highestLevel.key`.
6. **`base` fijo en `vite.config.ts`**: rompe Android y la PWA; va condicional (cambio 5). Además el paso 3
   olvida `sw.js`, el manifest, `pwa.ts`, `SettingsModal.tsx` y `privacy.html` (cambio 6).
7. **`GAME_READY` en `main.tsx`** antes de que la app escuche: si el padre contesta `USER_INFO` rápido, se
   pierde. Emitir desde `App` montada.
8. **Paso 5 (`scp` a Contabo)**: el despliegue está fuera de alcance de este plan.

## Aceptación de la futura implementación

- Tests de `hostBridge`: no emite sin iframe, en nativo ni sin origen; emite con el origen exacto; ignora
  mensajes de otro origen o fuente; un `GAME_COMPLETE` por `seed`.
- `npm run build` normal sigue con `base` `/` y el smoke Android verde; el build de subruta abre offline
  desde `/juegos/gravity-crema/`.
- `dist/` sigue limpio de `qa_force_game_over` / `VITE_ENABLE_QA_HOOKS`.
