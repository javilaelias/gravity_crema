import { existsSync, mkdirSync, openSync } from "node:fs";
import { spawn, spawnSync } from "node:child_process";
import path from "node:path";
import sharp from "sharp";

const root = process.cwd();
const avdName = process.env.ANDROID_AVD_NAME ?? "GravityCrema_API35_CI";
const launchWaitMs = Number(process.env.ANDROID_SMOKE_LAUNCH_WAIT_MS ?? 50000);
const packageName = "com.gravitycrema.oncecrema";
const activityName = `${packageName}/.MainActivity`;
const namedApkPath = path.join(root, "android", "app", "build", "outputs", "apk", "debug", "gravitU-debug.apk");
const defaultApkPath = path.join(root, "android", "app", "build", "outputs", "apk", "debug", "app-debug.apk");
const apkPath = existsSync(namedApkPath) ? namedApkPath : defaultApkPath;
const qaDir = path.join(root, "qa");

function androidSdkPath() {
  if (process.env.ANDROID_HOME) {
    return process.env.ANDROID_HOME;
  }

  if (process.env.ANDROID_SDK_ROOT) {
    return process.env.ANDROID_SDK_ROOT;
  }

  if (process.platform === "win32" && process.env.LOCALAPPDATA) {
    return path.join(process.env.LOCALAPPDATA, "Android", "Sdk");
  }

  return path.join(process.env.HOME ?? "", "Android", "Sdk");
}

function toolPath(...segments) {
  const extension = process.platform === "win32" ? ".exe" : "";
  return path.join(androidSdkPath(), ...segments) + extension;
}

const adb = toolPath("platform-tools", "adb");
const emulator = toolPath("emulator", "emulator");
const avdHome = process.env.ANDROID_AVD_HOME
  ?? (process.env.USERPROFILE
    ? path.join(process.env.USERPROFILE, ".android", ".android", "avd")
    : undefined);

// Serial del AVD (emulator-*): adb nunca apunta a un teléfono conectado.
let emulatorSerial = process.env.ANDROID_SERIAL?.startsWith("emulator-")
  ? process.env.ANDROID_SERIAL
  : undefined;

function run(command, args, options = {}) {
  const fullArgs =
    command === adb && emulatorSerial && args[0] !== "devices"
      ? ["-s", emulatorSerial, ...args]
      : args;
  const result = spawnSync(command, fullArgs, {
    cwd: root,
    env: {
      ...process.env,
      ...(avdHome ? { ANDROID_AVD_HOME: avdHome } : {}),
    },
    shell: false,
    stdio: options.capture ? "pipe" : "inherit",
    encoding: "utf8",
    ...options,
  });

  if (result.status !== 0) {
    throw new Error(`${command} ${fullArgs.join(" ")} failed with exit ${result.status}`);
  }

  return result.stdout ?? "";
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function adbOutput(args) {
  return run(adb, args, { capture: true }).trim();
}

function isDeviceOnline() {
  const emulators = adbOutput(["devices"])
    .split("\n")
    .map((line) => line.trim().split("\t"))
    .filter(([serial, state]) => serial.startsWith("emulator-") && state === "device")
    .map(([serial]) => serial);

  if (emulatorSerial) {
    return emulators.includes(emulatorSerial);
  }

  emulatorSerial = emulators[0];
  return emulatorSerial !== undefined;
}

function startEmulatorIfNeeded() {
  if (isDeviceOnline()) {
    console.log("Android device already online.");
    return;
  }

  if (!existsSync(emulator)) {
    throw new Error(`Missing emulator executable: ${emulator}`);
  }

  mkdirSync(path.join(root, ".tools"), { recursive: true });
  const out = openSync(path.join(root, ".tools", "android-smoke-emulator.out.log"), "a");
  const err = openSync(path.join(root, ".tools", "android-smoke-emulator.err.log"), "a");
  const args = [
    "-avd",
    avdName,
    "-no-window",
    "-no-audio",
    "-no-boot-anim",
    "-gpu",
    "swiftshader_indirect",
    "-no-snapshot-load",
  ];

  if (process.env.ANDROID_SMOKE_WIPE === "1") {
    args.push("-wipe-data");
  }

  const child = spawn(emulator, args, {
    cwd: root,
    detached: true,
    env: {
      ...process.env,
      ...(avdHome ? { ANDROID_AVD_HOME: avdHome } : {}),
    },
    stdio: ["ignore", out, err],
    windowsHide: true,
  });

  child.unref();
  console.log(`Started emulator ${avdName} with pid ${child.pid}.`);
}

async function waitForBoot() {
  const deadline = Date.now() + 300000;

  while (Date.now() < deadline) {
    if (isDeviceOnline()) {
      const boot = adbOutput(["shell", "getprop", "sys.boot_completed"]);
      if (boot === "1") {
        return;
      }
    }

    await sleep(5000);
  }

  throw new Error("Android emulator did not boot within 5 minutes.");
}

function screenSize() {
  const output = adbOutput(["shell", "wm", "size"]);
  const match = output.match(/Physical size:\s*(\d+)x(\d+)/);

  if (!match) {
    return { width: 1080, height: 2340 };
  }

  return { width: Number(match[1]), height: Number(match[2]) };
}

function scaledPoint(x, y, size) {
  return [
    Math.round((x / 1080) * size.width).toString(),
    Math.round((y / 2340) * size.height).toString(),
  ];
}

function tapScaled(x, y, size) {
  run(adb, ["shell", "input", "tap", ...scaledPoint(x, y, size)]);
}

function screenshot(remoteName, localName) {
  const remotePath = `/data/local/tmp/${remoteName}`;
  const localPath = path.join(qaDir, localName);
  const localRelativePath = path.join("qa", localName);

  run(adb, ["shell", "screencap", "-p", remotePath]);
  run(adb, ["pull", remotePath, localRelativePath]);
  console.log(`Saved ${localPath}`);
  return localPath;
}

function dumpWindowXml() {
  try {
    run(adb, ["shell", "uiautomator", "dump", "/data/local/tmp/window.xml"], {
      capture: true,
    });
    return adbOutput(["shell", "cat", "/data/local/tmp/window.xml"]);
  } catch (error) {
    console.warn(
      `Could not dump Android window hierarchy: ${
        error instanceof Error ? error.message : String(error)
      }`,
    );
    return "";
  }
}

function centerFromBounds(xml, resourceId) {
  const escapedResourceId = resourceId.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = xml.match(
    new RegExp(
      `resource-id="${escapedResourceId}"[^>]*bounds="\\[(\\d+),(\\d+)\\]\\[(\\d+),(\\d+)\\]"`,
    ),
  );

  if (!match) {
    return undefined;
  }

  const [, left, top, right, bottom] = match.map(Number);
  return [
    Math.round((left + right) / 2).toString(),
    Math.round((top + bottom) / 2).toString(),
  ];
}

async function dismissSystemAnrIfPresent() {
  const xml = dumpWindowXml();
  if (!xml.includes("isn't responding") && !xml.includes("Application Not Responding")) {
    return false;
  }

  const waitPoint = centerFromBounds(xml, "android:id/aerr_wait") ?? ["300", "1350"];
  console.warn("Detected Android system ANR dialog. Tapping Wait and allowing the emulator to recover.");
  run(adb, ["shell", "input", "tap", ...waitPoint]);
  await sleep(30000);
  return true;
}

async function assertNoSystemAnr() {
  const xml = dumpWindowXml();
  if (xml.includes("isn't responding") || xml.includes("Application Not Responding")) {
    throw new Error("Android smoke blocked by system ANR dialog.");
  }
}

async function visualMetrics(localPath) {
  const { data, info } = await sharp(localPath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  let darkPixels = 0;
  let lightPixels = 0;
  const totalPixels = info.width * info.height;
  const colorBuckets = new Set();

  for (let index = 0; index < data.length; index += 3) {
    const red = data[index];
    const green = data[index + 1];
    const blue = data[index + 2];
    const luminance = red + green + blue;

    if (luminance < 360) {
      darkPixels += 1;
    }

    if (luminance > 690) {
      lightPixels += 1;
    }

    colorBuckets.add(`${red >> 4},${green >> 4},${blue >> 4}`);
  }

  return {
    colorBuckets: colorBuckets.size,
    darkRatio: darkPixels / totalPixels,
    lightRatio: lightPixels / totalPixels,
  };
}

async function assertScreenshotHasContent(localPath, label, options = {}) {
  const {
    minColorBuckets = 60,
    minDarkRatio = 0.08,
    minLightRatio = 0.03,
  } = options;
  const metrics = await visualMetrics(localPath);
  if (
    metrics.darkRatio < minDarkRatio ||
    metrics.lightRatio < minLightRatio ||
    metrics.colorBuckets < minColorBuckets
  ) {
    throw new Error(
      `Android smoke captured an invalid ${label} screen ` +
        `(${metrics.darkRatio.toFixed(4)} dark, ${metrics.lightRatio.toFixed(4)} light, ` +
        `${metrics.colorBuckets} color buckets).`,
    );
  }
}

async function assertScreensDiffer(referencePath, localPath, label) {
  const reference = await sharp(referencePath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const candidate = await sharp(localPath)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  if (
    reference.info.width !== candidate.info.width ||
    reference.info.height !== candidate.info.height
  ) {
    throw new Error(`Android smoke cannot compare ${label}; screenshot sizes differ.`);
  }

  let changedPixels = 0;
  const totalPixels = reference.info.width * reference.info.height;

  for (let index = 0; index < reference.data.length; index += 3) {
    const delta =
      Math.abs(reference.data[index] - candidate.data[index]) +
      Math.abs(reference.data[index + 1] - candidate.data[index + 1]) +
      Math.abs(reference.data[index + 2] - candidate.data[index + 2]);

    if (delta > 36) {
      changedPixels += 1;
    }
  }

  const changedRatio = changedPixels / totalPixels;
  if (changedRatio < 0.08) {
    throw new Error(
      `Android smoke expected ${label} to change the screen ` +
        `(${changedRatio.toFixed(4)} changed pixel ratio).`,
    );
  }
}

async function captureValidatedScreen(label, referencePath, options = {}) {
  await sleep(1200);
  await assertNoSystemAnr();
  const localPath = screenshot(`${label}.png`, `${label}.png`);
  await assertScreenshotHasContent(localPath, label, options);

  if (referencePath) {
    await assertScreensDiffer(referencePath, localPath, label);
  }

  return localPath;
}

async function restartAppAndWait(label, timeoutMs = 60000) {
  run(adb, ["shell", "am", "force-stop", packageName]);
  run(adb, ["shell", "am", "start", "-n", activityName]);
  await sleep(3000);
  const localPath = await waitForVisualContent(label, timeoutMs);
  await assertScreenshotHasContent(localPath, label);
  return localPath;
}

async function waitForVisualContent(label, timeoutMs = 120000) {
  const deadline = Date.now() + timeoutMs;
  let lastMetrics = { colorBuckets: 0, darkRatio: 0, lightRatio: 0 };

  while (Date.now() < deadline) {
    const probe = screenshot(`${label}.png`, `${label}.png`);
    lastMetrics = await visualMetrics(probe);

    if (
      lastMetrics.darkRatio >= 0.08 &&
      lastMetrics.lightRatio >= 0.02 &&
      lastMetrics.colorBuckets >= 60
    ) {
      if (await dismissSystemAnrIfPresent()) {
        await sleep(5000);
        continue;
      }

      return probe;
    }

    await sleep(5000);
  }

  throw new Error(
    `Android smoke timed out waiting for visual content in ${label} ` +
      `(${lastMetrics.darkRatio.toFixed(4)} dark, ${lastMetrics.lightRatio.toFixed(4)} light, ` +
      `${lastMetrics.colorBuckets} color buckets).`,
  );
}

async function main() {
  if (!existsSync(adb)) {
    throw new Error(`Missing adb executable: ${adb}`);
  }

  if (!existsSync(apkPath)) {
    throw new Error(`Missing debug APK. Run npm run android:debug first: ${apkPath}`);
  }

  mkdirSync(qaDir, { recursive: true });
  startEmulatorIfNeeded();
  await waitForBoot();

  console.log(adbOutput(["devices", "-l"]));
  run(adb, ["install", "-r", apkPath]);
  run(adb, ["shell", "pm", "clear", packageName]);
  run(adb, ["shell", "am", "force-stop", packageName]);
  run(adb, ["shell", "am", "start", "-n", activityName]);
  await sleep(launchWaitMs);
  await waitForVisualContent("android-smoke-before-play");

  const size = screenSize();
  const [tutorialScrollX, tutorialScrollStartY] = scaledPoint(540, 1780, size);
  const [, tutorialScrollEndY] = scaledPoint(540, 680, size);
  for (let index = 0; index < 4; index += 1) {
    run(adb, [
      "shell",
      "input",
      "swipe",
      tutorialScrollX,
      tutorialScrollStartY,
      tutorialScrollX,
      tutorialScrollEndY,
      "420",
    ]);
    await sleep(350);
  }
  tapScaled(540, 2200, size);
  await sleep(3000);
  const loadedScreenshot = await waitForVisualContent("android-smoke-loaded", 60000);
  await assertScreenshotHasContent(loadedScreenshot, "loaded");

  const [startX, startY] = scaledPoint(420, 1480, size);
  const [endX, endY] = scaledPoint(420, 870, size);

  run(adb, ["shell", "input", "swipe", startX, startY, endX, endY, "350"]);
  await sleep(2000);
  const swipeScreenshot = await waitForVisualContent("android-smoke-after-swipe", 60000);
  await assertScreenshotHasContent(swipeScreenshot, "after-swipe");

  assertWindowText("es", ["PUNTOS", "Idioma: Español"]);
  await checkTopbarScreens("android-smoke", swipeScreenshot, size);

  // Pasada EN: se cambia el idioma tocando el selector de la barra (sin hook QA).
  await restartAppAndWait("android-smoke-before-en");
  tapScaled(topbar.language[0], topbar.language[1], size);
  await sleep(1500);
  assertWindowText("en", ["SCORE", "Language: English"]);
  const englishScreenshot = await captureValidatedScreen("android-smoke-en-loaded");
  await checkTopbarScreens("android-smoke-en", englishScreenshot, size);
}

// Centros de la barra superior en px de 1080x2340 (validados en v1.0.0 tras G1/G3:
// tema, idioma, ajustes, ayuda, reiniciar). El título dispara el hook QA de fin de partida.
const topbar = {
  language: [565, 255],
  settings: [705, 255],
  help: [850, 255],
  title: [260, 300],
};

function assertWindowText(label, expectedTexts) {
  // Sin distinguir mayúsculas: el árbol de accesibilidad del WebView aplica text-transform.
  const xml = dumpWindowXml().toLowerCase();
  const missing = expectedTexts.filter((text) => !xml.includes(text.toLowerCase()));

  if (missing.length > 0) {
    throw new Error(`Android smoke (${label}) did not find: ${missing.join(", ")}.`);
  }
}

async function checkTopbarScreens(prefix, referenceScreenshot, size) {
  tapScaled(topbar.settings[0], topbar.settings[1], size);
  await captureValidatedScreen(`${prefix}-settings`, referenceScreenshot, {
    minLightRatio: 0.005,
  });

  const afterSettingsScreenshot = await restartAppAndWait(`${prefix}-after-settings`);
  tapScaled(topbar.help[0], topbar.help[1], size);
  await captureValidatedScreen(`${prefix}-help`, afterSettingsScreenshot, {
    minLightRatio: 0.005,
  });

  const beforeGameOverScreenshot = await restartAppAndWait(`${prefix}-before-game-over`);
  for (let index = 0; index < 5; index += 1) {
    tapScaled(topbar.title[0], topbar.title[1], size);
    await sleep(140);
  }

  await captureValidatedScreen(`${prefix}-game-over`, beforeGameOverScreenshot, {
    minLightRatio: 0.003,
  });
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
