# G5 — Marca final (icono, splash, favicon, manifest)

Riesgo: novedoso — dirección visual nueva de la marca (icono y splash), dentro de la paleta crema/guinda ya aprobada.
Plan padre: `openspec/changes/plan-v1-0-0/proposal.md` (ítem G5; §6: subir `CACHE_NAME` de `public/sw.js`).

## Por qué
El icono, el favicon y el splash usan un "gU" temporal en texto (depende de la fuente del sistema, se lee mal a
48 px y en el maskable queda al borde de la zona segura). El splash es guinda fijo y no sigue el tema.

## Qué cambia
- Marca: símbolo sin letras ni escudo — pelota crema cayendo (estelas doradas = gravedad) sobre una fila de tres
  fichas (la del centro dorada) y una base dorada. Solo formas vectoriales, colores de la paleta.
- `public/icons/app-icon.svg` (any, fondo redondeado), `public/icons/maskable-icon.svg` (fondo a sangre, símbolo
  escalado 0,78 para quedar dentro del círculo seguro de radio 40 %), `public/favicon.svg` (mismo símbolo, trazo
  simplificado para 16–32 px).
- `scripts/generate-android-assets.mjs`: el foreground adaptativo sale del maskable centrado a 2/3 del lienzo
  (zona visible 72/108 dp), no del icono "any" con esquinas que Android recortaba.
- Regenerar con `npm run android:assets`: icon-192/512, maskable-512, mipmaps y splash nativos.
- `AppSplash`: componente `BrandMark` (SVG inline, `aria-hidden`) en lugar de "gU"; el splash usa tokens
  `--splash-*`: crema en tema claro, guinda profundo en oscuro.
- `public/sw.js`: `CACHE_NAME` → `gravity-crema-v2`.
- Test `src/ui/brand.test.ts`: ningún asset de marca contiene "gU"/`<text`, el maskable declara la escala de zona
  segura, `CACHE_NAME` ≠ v1.

## Fuera de alcance
Aprobación estética final (M4, manual: provisional = lo generado), firma Android, escudo/nombre del club,
cambios de barra superior (el smoke Android no se recalibra).
