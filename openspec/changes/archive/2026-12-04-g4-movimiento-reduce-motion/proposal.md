# G4 — Movimiento y reduce-motion

Riesgo: mecánico — solo CSS de movimiento y un test de lectura de `style.css`; sin dependencias ni contrato externo.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G4, §6: reduce-motion cubre `transition` y el loader;
`:active` solo donde falte).

## Por qué
La regla global de reduce-motion solo acorta `animation-duration`: las `transition` (fichas, toggle) siguen
desplazándose y el loader `splash-load` (infinito) parpadea a 1 ms por ciclo. Modales y pestañas aparecen sin
transición y ningún botón da feedback al tocar.

## Qué cambia (solo `src/style.css` + test)
- Curva `--ease-out` (cubic-bezier(0.23, 1, 0.32, 1)) compartida.
- Modales (`.modal-backdrop`, `.onboarding-backdrop` y sus paneles): entrada opacidad 160 ms + panel
  opacidad/escala 0.96→1 en 200 ms. Sin salida animada (se desmontan).
- Pestañas `.view-tabs`, segmentado de Ajustes: transición de color/fondo/borde 150 ms.
- `:active` scale(0.97) 120 ms en `.icon-button`, `.button`, `.ghost-button`, `.view-tabs button`,
  `.setting-segmented button`, `.install-banner`, `.achievement-toast__close`.
- Toast (`toast-in` 180 ms), `pop-in` 120 ms y `splash-in` 180 ms se conservan; las fichas (115 ms) no se tocan:
  el swipe no gana animación.
- Reduce-motion: además de `animation-duration`, `animation-iteration-count: 1`, `transition-duration: 1ms`;
  loader estático (sin animación, barra completa tenue); `:active` sin escala (solo opacidad); paneles sin escala.
- Test `src/ui/motion.test.ts`: toda duración en `transition`/`animation` finita < 300 ms, el bloque reduce-motion
  cubre transition, iteraciones y loader.

## Fuera de alcance
Splash/marca (G5), motor `src/game`, temporizadores JS (splash 1300 ms y toast 3400 ms son permanencia, no movimiento).
