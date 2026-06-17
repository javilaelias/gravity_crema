import { Capacitor } from "@capacitor/core";
import { SplashScreen } from "@capacitor/splash-screen";
import { StatusBar, Style } from "@capacitor/status-bar";

export async function configureNativeChrome(): Promise<void> {
  if (!Capacitor.isNativePlatform()) {
    return;
  }

  await Promise.allSettled([
    StatusBar.setBackgroundColor({ color: "#5b1020" }),
    StatusBar.setStyle({ style: Style.Dark }),
    SplashScreen.hide(),
  ]);
}
