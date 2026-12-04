# qa/

Salida de las pruebas visuales; casi todo se genera y git lo ignora (`.gitignore`, G8).

Se versiona solo:

- `qa/README.md` (este archivo).
- `qa/g5-marca/sheet.mjs` y `qa/g5-marca/splash.mjs`: generan las hojas de revisión de icono y splash (G5).

Se genera y no se versiona:

- `qa/mobile-visual/`: `npm run build && npm run qa:visual:mobile`. Recorre idioma (es/en) × tema
  (claro/oscuro) × 360/412 px × onboarding + 4 vistas, reporta desbordes de texto y sale con código 1 si hay alguno.
  Con una URL (`npm run qa:visual:mobile -- http://127.0.0.1:5173`) usa ese servidor en vez de `vite preview`.
- `qa/*.png`, `qa/*.txt`, `qa/*.xml`: capturas, logcat y volcados de `npm run android:smoke`.
- Hojas PNG de `qa/g5-marca/` y capturas sueltas de cada ítem (`qa/g6-privacidad/`, …).
