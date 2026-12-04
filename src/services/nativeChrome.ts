import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";
import { themeChromeColors, type ResolvedTheme } from "../theme";

/** La barra de estado sigue al tema; el splash nativo queda guinda único (recursos Android). */
export async function syncNativeStatusBar(theme: ResolvedTheme): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  await Promise.allSettled([
    StatusBar.setBackgroundColor({ color: themeChromeColors[theme] }),
    // Style.Dark = iconos claros (fondo oscuro); Style.Light = iconos oscuros (fondo claro).
    StatusBar.setStyle({ style: theme === "dark" ? Style.Dark : Style.Light }),
  ]);
}

export async function configureNativeChrome(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  const theme: ResolvedTheme =
    document.documentElement.dataset.theme === "dark" ? "dark" : "light";
  await Promise.allSettled([syncNativeStatusBar(theme), SplashScreen.hide()]);
}
