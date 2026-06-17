# Android Build

This project uses Capacitor with the same Vite/React build that powers the web app.

## Commands

```bash
npm run android:sync
npm run android:debug
npm run android:release-key
npm run android:bundle
npm run android:smoke
npm run android:open
```

`npm run android:debug` builds the web app, regenerates Android launcher/splash assets, syncs Capacitor, and creates:

```txt
android/app/build/outputs/apk/debug/app-debug.apk
```

`npm run android:release-key` creates a local upload keystore for internal testing:

```txt
android/keystore.properties
android/keystores/once-crema-upload.jks
```

Both files are ignored by git. Back them up securely before using the key for a real Play Console app.

`npm run android:bundle` creates the signed Android App Bundle:

```txt
android/app/build/outputs/bundle/release/app-release.aab
```

## Android Smoke Test

Use the normal API 35 x86_64 emulator for gameplay QA:

```bash
avdmanager create avd --name GravityCrema_API35_Stable --package "system-images;android-35;google_apis_playstore;x86_64" --device "pixel_5"
npm run android:debug
npm run android:smoke
```

`npm run android:smoke` installs the debug APK, launches the app, waits for the cold WebView startup, captures:

```txt
qa/android-smoke-loaded.png
qa/android-smoke-after-swipe.png
```

The current local 16 KB page-size emulator image (`sdk_gphone16k_x86_64`) reproduced WebView/Chromium ANRs and a native `libmonochrome_64.so` crash during touch testing. Keep it as a separate compatibility check, but do not use it as the primary gameplay smoke-test emulator until WebView on that image is stable.

## Java

Capacitor Android currently needs Java 21 for this project. The local workspace has a `.tools/jdk21` folder ignored by git; the debug build script uses it automatically when present.

For a fresh checkout, install JDK 21 or recreate the local toolchain before building Android.

## Google Play

The project currently targets API 35 through `android/variables.gradle`, which satisfies Google's currently published target API requirement for new apps and updates as of May 2026. Recheck before submission, because Google Play target API requirements change annually.

## Native Plugins

The app currently uses:

- `@capacitor/haptics`
- `@capacitor/share`
- `@capacitor/splash-screen`
- `@capacitor/status-bar`

The web app still works without native plugins; native calls are isolated in `src/services`.
