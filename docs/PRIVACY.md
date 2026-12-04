# Política de privacidad de gravitU / gravitU Privacy Policy

> **BORRADOR / DRAFT** — pendiente de revisión, titular y contacto (M3 en `PENDIENTES-USUARIO.md`).
> Versión dentro de la app: `public/privacy.html` (mantener ambos textos iguales).
> Última actualización: 2026-12-04.

## Español

**Resumen:** gravitU no recoge datos personales. Todo lo que guarda se queda en tu dispositivo.

### Qué se guarda y dónde
gravitU guarda estos datos solo en el almacenamiento local de tu dispositivo (`localStorage` del navegador o de la app):

- `gravity-crema-save-v1`: la partida en curso (tablero y puntaje).
- `gravity-crema-onboarding-v3`: si ya viste el tutorial.
- `gravity-crema-preferences-v1`: sonido, vibración, idioma y tema.
- `gravity-crema-local-stats-v1`: estadísticas de juego (partidas, victorias, récord, movimientos, veces compartido).
- `gravity-crema-local-achievements-v1`: logros desbloqueados.

En la versión web, el service worker guarda además una copia de los archivos de la app (caché `gravity-crema-*`) para que funcione sin conexión. No contiene datos tuyos.

### Qué NO hace
- No envía datos a ningún servidor: la app no hace peticiones de red con tus datos.
- La app Android declara el permiso de Internet porque lo exige su motor web (Capacitor); no lo usa para enviar datos.
- No tiene cuentas, inicio de sesión ni anuncios.
- No usa analytics externo ni comparte datos con terceros. Los eventos de juego solo alimentan las estadísticas y logros locales.
- Las funciones nativas que usa (vibración, compartir, pantalla de inicio y barra de estado) no envían datos. Compartir solo abre el menú del sistema (o copia al portapapeles) el texto de tu resultado; tú eliges si y con quién lo compartes.

### Cómo borrar tus datos
En **Ajustes → Privacidad → Borrar mis datos**. Se borran todas las claves `gravity-crema-*` y la caché offline, y la app vuelve a empezar. También se borran al desinstalar la app o limpiar los datos del sitio en el navegador.

### Menores
gravitU no recoge datos de nadie, tampoco de menores de edad.

### Cambios
Si alguna vez se añaden anuncios (por ejemplo AdMob) o analítica (por ejemplo Firebase), esta política se actualizará **antes** de publicar ese cambio, explicando qué datos se envían y a quién.

### Contacto
Titular: CONTACTO_PENDIENTE · Correo: CONTACTO_PENDIENTE

## English

**Summary:** gravitU does not collect personal data. Everything it stores stays on your device.

### What is stored and where
gravitU stores this data only in your device's local storage (`localStorage` of the browser or the app):

- `gravity-crema-save-v1`: the game in progress (board and score).
- `gravity-crema-onboarding-v3`: whether you have seen the tutorial.
- `gravity-crema-preferences-v1`: sound, vibration, language and theme.
- `gravity-crema-local-stats-v1`: game statistics (games, wins, best score, moves, times shared).
- `gravity-crema-local-achievements-v1`: unlocked badges.

On the web version, the service worker also keeps a copy of the app files (cache `gravity-crema-*`) so it works offline. It contains no data about you.

### What it does NOT do
- It sends no data to any server: the app makes no network requests with your data.
- The Android app declares the Internet permission because its web engine (Capacitor) requires it; it does not use it to send data.
- It has no accounts, sign-in or ads.
- It uses no external analytics and shares no data with third parties. Game events only feed the local stats and badges.
- The native features it uses (vibration, share, splash screen and status bar) send no data. Share only opens the system menu (or copies to the clipboard) your result text; you choose whether and with whom to share it.

### How to delete your data
Go to **Settings → Privacy → Delete my data**. All `gravity-crema-*` keys and the offline cache are deleted and the app starts over. Uninstalling the app or clearing the site data in your browser also deletes them.

### Children
gravitU collects no data from anyone, including children.

### Changes
If ads (for example AdMob) or analytics (for example Firebase) are ever added, this policy will be updated **before** that change ships, explaining what data is sent and to whom.

### Contact
Owner: CONTACTO_PENDIENTE · Email: CONTACTO_PENDIENTE
