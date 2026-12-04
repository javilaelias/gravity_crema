# Tareas — G4

- [x] 1. Curva compartida, entradas de modal, transición de pestañas y segmentado
- [x] 2. `:active` en botones que no lo tenían
- [x] 3. Bloque reduce-motion: transition, iteraciones, loader estático, sin escala
- [x] 4. Test `src/ui/motion.test.ts`; typecheck + test + build, `dist/` limpio
- [x] 5. Smoke ES/EN, claro/oscuro, reduce-motion

## Cierre
Puerta de salida: `/code-review low` con 2 hallazgos descartados (falsos): "la transition de botones pisa otras previas" (ningún botón tenía transition; solo fichas y toggle) y "panel-in pisa un translate de centrado" (paneles centrados por flex). juvinqa APROBADO; aplicada su nota 1: con reduce-motion paneles y toast solo opacidad, `pop-in` desactivado. Tabla: fichas 115/100, toggle 120, botones `:active` scale(.97) 120, pestañas/segmentado 150, splash-in 180, pop-in 120, toast-in 180, backdrop-in 160, panel-in 200; loader 980 infinito solo sin reduce. UI manejada (Playwright `vite preview` 360 px; ES-claro y EN-oscuro con reduce, ES-oscuro y EN-claro sin él): splash/loader (con reduce, barra estática completa), cambio de pestaña Álbum↔Juego, `:active` del botón de ayuda, apertura y cierre del modal de ayuda, swipe con flechas (las fichas se mueven al instante; transición de 1 ms con reduce). La barra superior no cambió, así que no hubo que recalibrar el smoke Android.
