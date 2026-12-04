# G2 — diseño

## Glosario EN de fichas (adaptado, no literal; short ≤ 8 caracteres como en ES)
| key | ES label / short | EN label / short |
|---|---|---|
| hincha | Hincha / Hincha | Fan / Fan |
| socio | Socio / Socio | Member / Member |
| canterano | Canterano / Cantera | Academy Kid / Academy |
| debutante | Debutante / Debut | Rookie / Rookie |
| titular | Titular / Titular | Starter / Starter |
| goleador | Goleador / Gol | Top Scorer / Scorer |
| capitan | Capitán / Capitán | Captain / Captain |
| idolo | Ídolo / Ídolo | Crowd Idol / Idol |
| campeon | Campeón / Campeón | Champion / Champ |
| leyenda | Leyenda / Leyenda | Legend / Legend |
| eterno | Eterno / Eterno | Immortal / Immortal |
| gloria-maxima | Gloria Máxima / Gloria | Ultimate Glory / Glory |

## Decisiones
- Claves dinámicas (`tile.${key}.label`) se resuelven en `src/i18n/content.ts`; un test exige que cada `key` del JSON y
  cada `AchievementId` tengan sus claves en ES y EN (la paridad ES/EN ya la cubre `i18n.test.ts`).
- Logros: título/descr. salen de i18n en render; el toast muestra el logro en el idioma activo al momento de mostrarse.
- Compartir: `VITE_SHARE_URL` vacío o ausente ⇒ payload sin `url`; en portapapeles se concatena la URL solo si existe.
- Tests: `content.test.ts` (cobertura de claves de fichas/logros) y `share.test.ts` (`buildSharePayload`).
