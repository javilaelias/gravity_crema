# G7 — Enganche futuro a CremayGuinda (solo documentación)

## Por qué
El plan v1.0.0 (§2, G7) pide dejar documentado cómo se integrará gravitU en CremayGuinda, sin implementarlo:
la integración se hace después, cuando CremayGuinda tenga login/ranking único.

## Qué cambia
- Nuevo `docs/INTEGRACION-CREMAYGUINDA.md`: contrato `GAME_READY`/`GAME_COMPLETE`/`USER_INFO` (según el
  receptor real de CremayGuinda), lista de cambios futuros con archivo y línea, correcciones a
  `CremayGuinda/integracion-juegos/gravity-crema/INSTRUCCIONES.md` (que se lee, no se modifica) y el veredicto.
- Ningún archivo de `src/`, `public/` ni `vite.config.ts` cambia.

## Fuera de alcance
Implementar el hook `postMessage`, cambiar `base`, desplegar, tocar CremayGuinda.

Riesgo: pequeño (docs)
