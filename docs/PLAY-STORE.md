# Ficha de Google Play — gravitU

> **BORRADOR** — textos y respuestas provisionales hasta M3 (titular, correo y URL pública de la política;
> ver `PENDIENTES-USUARIO.md`). Nada de esto se ha subido a Play Console.
> Coherente con `docs/PRIVACY.md` (G6). Última actualización: 2026-12-04.

## Reglas de marca

- Sin escudo, nombre oficial ni apodos de ningún club en textos ni gráficos. El nombre `gravitU`
  no se traduce y se escribe en un solo color (sin destacar la "U").
- La descripción larga cierra aclarando que es un juego independiente, sin relación con clubes ni ligas.

## Textos (límites de Play: título 30, corta 80, larga 4000 caracteres)

Conteo en caracteres Unicode (`[...texto].length` en Node), calculado sobre el texto exacto de cada bloque.

### Español (es-419, idioma predeterminado)

**Título** (25/30):

```text
gravitU: puzzle futbolero
```

**Descripción corta** (73/80):

```text
Desliza, fusiona fichas futboleras y llega a Gloria Máxima. Sin anuncios.
```

**Descripción larga** (959/4000):

```text
gravitU es un puzzle de fusión de números con alma futbolera. Desliza el tablero, junta dos fichas iguales y súbelas de nivel: de Hincha a Socio, de Canterano a Titular, de Goleador a Capitán… hasta llegar a Gloria Máxima.

CÓMO SE JUEGA
• Desliza en cualquier dirección: todas las fichas se mueven a la vez.
• Dos fichas iguales se fusionan en la siguiente.
• Cada jugada suma puntos; llega a 2048 y bate tu récord.
• Un tutorial corto de 3 niveles te enseña lo básico.

LO QUE TRAE
• 12 fichas futboleras para coleccionar en el Álbum.
• Logros y estadísticas de tus partidas.
• Comparte tu resultado con un toque.
• Tema claro y oscuro, en español e inglés.
• Funciona sin conexión.

TU PRIVACIDAD
• Sin anuncios, sin cuentas y sin registro.
• No recoge datos: tu partida, estadísticas y logros se guardan solo en tu dispositivo.
• Puedes borrar tus datos desde Ajustes → Privacidad.

gravitU es un juego independiente, sin relación con ningún club ni liga.
```

### English (en-US)

**Título** (24/30):

```text
gravitU: football puzzle
```

**Descripción corta** (73/80):

```text
Swipe, merge football tiles and reach Ultimate Glory. No ads, no sign-up.
```

**Descripción larga** (892/4000):

```text
gravitU is a number-merging puzzle with a football heart. Swipe the board, join two matching tiles and level them up: from Fan to Member, from Academy Kid to Starter, from Top Scorer to Captain… all the way to Ultimate Glory.

HOW TO PLAY
• Swipe in any direction: every tile moves at once.
• Two matching tiles merge into the next one.
• Every move scores points; reach 2048 and beat your record.
• A short 3-level tutorial teaches you the basics.

WHAT'S INSIDE
• 12 football tiles to collect in the Album.
• Badges and stats for your games.
• Share your result with one tap.
• Light and dark theme, in Spanish and English.
• Works offline.

YOUR PRIVACY
• No ads, no accounts, no sign-up.
• No data collected: your game, stats and badges stay only on your device.
• Delete your data any time from Settings → Privacy.

gravitU is an independent game, not affiliated with any club or league.
```

## Datos de la ficha

- **Tipo de app:** Juego · **Categoría:** Puzles (Puzzle) · **Etiquetas sugeridas:** Puzle, Casual, Un jugador, Sin conexión.
- **Precio:** gratis. **Anuncios:** no contiene anuncios. **Compras dentro de la app:** no.
- **Correo de contacto / sitio web:** `CONTACTO_PENDIENTE` (M3).
- **URL de la política de privacidad:** `CONTACTO_PENDIENTE` (M3: publicar `public/privacy.html` en una URL pública).

## Clasificación de contenido (cuestionario IARC) — respuestas previstas

Categoría del cuestionario: Juego. Respuestas: sin violencia, sin miedo, sin contenido sexual, sin lenguaje
soez, sin drogas/alcohol/tabaco, sin apuestas ni simulación de apuestas, sin interacción entre usuarios
(compartir abre el menú del sistema con un texto), sin compartir ubicación, sin compras digitales.
**Resultado esperado:** la clasificación mínima (PEGI 3 / ESRB Everyone / Clasificación para todos). El
resultado real lo da IARC al enviar el cuestionario.

## Público objetivo — propuesta (decide el dueño al subir)

- Propuesta: **13 años o más**. Elegir franjas menores de 13 activa la política de Familias (revisión extra y
  requisitos de anuncios/SDK). La app no recoge datos de nadie, así que cumpliría, pero es una decisión del dueño.

## Seguridad de los datos (Data safety) — respuestas

Fuente: inventario real de `docs/PRIVACY.md`.

- **¿La app recopila o comparte alguno de los tipos de datos de usuario requeridos?** No.
  - Recopilar: no. Todo se guarda solo en el dispositivo (`localStorage`: claves `gravity-crema-save-v1`,
    `-onboarding-v3`, `-preferences-v1`, `-local-stats-v1`, `-local-achievements-v1`); según la definición de
    Play, los datos que no salen del dispositivo no cuentan como "recopilados".
  - Compartir: no. Sin analytics, anuncios ni SDK de terceros que envíen datos.
- **¿Los datos se encriptan en tránsito?** No aplica (no hay transmisión de datos).
- **¿Los usuarios pueden pedir que se borren sus datos?** Sí: Ajustes → Privacidad → Borrar mis datos, o
  desinstalando la app.
- **Permiso `INTERNET`:** lo declara Capacitor (motor web); no se usa para enviar datos. Se menciona en la
  política.
- Si se añade AdMob/Firebase u otro SDK, esta sección y la política se actualizan **antes** de publicar.

## Gráficos (`store/`, regenerables)

Se generan con `npm run build && npm run store:assets` (`scripts/generate-store-assets.mjs`, Playwright + sharp).

- `store/icon-512.png` — icono 512×512 PNG (desde `public/icons/app-icon.svg`).
- `store/feature-graphic-1024x500.png` — gráfico destacado 1024×500 PNG sin transparencia; solo marca, sin
  texto traducible (sirve para ES y EN).
- `store/screenshots/<idioma>-<tema>-<n>-<vista>.png` — 16 capturas 1080×1920 (9:16): por idioma (es, en)
  4 vistas (juego, álbum, stats, logros) en claro y en oscuro. Sugerido para la ficha: las 4 en claro y, si
  se quiere mostrar el tema oscuro, añadir `*-dark-1-juego.png` (Play acepta 2–8 por idioma).
- Las estadísticas y logros de las capturas son datos de ejemplo sembrados por el script (`scripts/lib/seed-storage.mjs`).
