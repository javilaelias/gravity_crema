// Textos de contenido con clave dinámica: fichas por `key` y logros por `id`.
// `content.test.ts` comprueba que cada ficha del JSON y cada logro tenga sus claves.
import type { AchievementId } from "../services/localAchievements";
import type { MessageKey, Translator } from "./index";

type TileField = "label" | "short" | "description";
type AchievementField = "title" | "description";

export function tileMessageKey(tileKey: string, field: TileField): MessageKey {
  return `tile.${tileKey}.${field}` as MessageKey;
}

export function achievementMessageKey(
  id: AchievementId,
  field: AchievementField,
): MessageKey {
  return `achievement.${id}.${field}` as MessageKey;
}

export function tileLabel(t: Translator, level: { key: string }): string {
  return t(tileMessageKey(level.key, "label"));
}

export function tileShortLabel(t: Translator, level: { key: string }): string {
  return t(tileMessageKey(level.key, "short"));
}

export function tileDescription(t: Translator, level: { key: string }): string {
  return t(tileMessageKey(level.key, "description"));
}

export function achievementTitle(t: Translator, id: AchievementId): string {
  return t(achievementMessageKey(id, "title"));
}

export function achievementDescription(t: Translator, id: AchievementId): string {
  return t(achievementMessageKey(id, "description"));
}
