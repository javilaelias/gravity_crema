import { createContext, useContext, useMemo, type ReactNode } from "react";
import {
  createTranslator,
  defaultLanguage,
  localeFor,
  type Language,
  type Translator,
} from "./index";

export interface I18nValue {
  language: Language;
  locale: string;
  t: Translator;
}

export function buildI18nValue(language: Language): I18nValue {
  return { language, locale: localeFor(language), t: createTranslator(language) };
}

const I18nContext = createContext<I18nValue>(buildI18nValue(defaultLanguage));

export function I18nProvider({
  language,
  children,
}: {
  language: Language;
  children: ReactNode;
}) {
  const value = useMemo(() => buildI18nValue(language), [language]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18nValue {
  return useContext(I18nContext);
}
