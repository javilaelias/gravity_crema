import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.gravitycrema.oncecrema",
  appName: "gravitU",
  webDir: "dist",
  android: {
    backgroundColor: "#5b1020",
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: true,
      backgroundColor: "#5b1020",
      androidScaleType: "CENTER_CROP",
      showSpinner: false,
    },
  },
};

export default config;
