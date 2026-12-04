/** Tema claro/oscuro (G3). Lógica pura + `applyTheme`, que toca el DOM y la barra de estado nativa. */
export type ThemePreference = "system" | "light" | "dark";
export type ResolvedTheme = "light" | "dark";

export const themePreferences: readonly ThemePreference[] = ["system", "light", "dark"];
export const defaultThemePreference: ThemePreference = "system";

/** Color de la barra del navegador/sistema por tema; coincide con `--page-bg` de `style.css`. */
export const themeChromeColors: Record<ResolvedTheme, string> = {
  light: "#f6eddc",
  dark: "#170b0f",
};

export const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

export function isThemePreference(value: unknown): value is ThemePreference {
  return typeof value === "string" && (themePreferences as readonly string[]).includes(value);
}

export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (preference === "system") {
    return systemPrefersDark ? "dark" : "light";
  }
  return preference;
}

export function nextThemePreference(preference: ThemePreference): ThemePreference {
  return themePreferences[(themePreferences.indexOf(preference) + 1) % themePreferences.length];
}

/** Subconjunto de `Document` que usa `applyTheme`; inyectable para tests (entorno node). */
export interface ThemeDocument {
  documentElement: { dataset: DOMStringMap; style: { colorScheme: string } };
  querySelector(selector: string): { setAttribute(name: string, value: string): void } | null;
}

export function applyTheme(theme: ResolvedTheme, doc: ThemeDocument = document): void {
  doc.documentElement.dataset.theme = theme;
  doc.documentElement.style.colorScheme = theme;
  doc.querySelector('meta[name="theme-color"]')?.setAttribute("content", themeChromeColors[theme]);
}
