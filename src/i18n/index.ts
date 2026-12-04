import { en } from "./en";
import { es, type MessageKey, type Messages } from "./es";

export type { MessageKey } from "./es";
export type Language = "es" | "en";
export type TranslateParams = Record<string, string | number>;
export type Translator = (key: MessageKey, params?: TranslateParams) => string;

export const languages: readonly Language[] = ["es", "en"];
export const defaultLanguage: Language = "es";
export const catalogs: Record<Language, Messages> = { es, en };

export function isLanguage(value: unknown): value is Language {
  return value === "es" || value === "en";
}

export function localeFor(language: Language): string {
  return language === "en" ? "en-US" : "es-PE";
}

export function translate(
  language: Language,
  key: MessageKey,
  params?: TranslateParams,
): string {
  const template = catalogs[language]?.[key] ?? es[key] ?? key;

  if (!params) {
    return template;
  }

  return template.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.prototype.hasOwnProperty.call(params, name) ? String(params[name]) : match,
  );
}

export function createTranslator(language: Language): Translator {
  return (key, params) => translate(language, key, params);
}
