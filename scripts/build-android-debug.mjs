import { copyFileSync, existsSync, readdirSync } from "node:fs";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const jdkRoot = path.join(root, ".tools", "jdk21");
// Cualquier JDK 21 descomprimido en .tools/jdk21 (la versión exacta cambia al reinstalarlo).
const localJdk = existsSync(jdkRoot)
  ? readdirSync(jdkRoot)
      .filter((name) => name.startsWith("jdk-21"))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
      .map((name) => path.join(jdkRoot, name))
      .at(-1) ?? ""
  : "";
const gradle = process.platform === "win32" ? ".\\gradlew.bat" : "./gradlew";
const defaultDebugApk = path.join(
  root,
  "android",
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "app-debug.apk",
);
const namedDebugApk = path.join(
  root,
  "android",
  "app",
  "build",
  "outputs",
  "apk",
  "debug",
  "gravitU-debug.apk",
);

function run(command, args, options = {}) {
  const { env: extraEnv = {}, ...spawnOptions } = options;
  const result = spawnSync(command, args, {
    cwd: root,
    env: {
      ...process.env,
      ...(localJdk && existsSync(localJdk) ? { JAVA_HOME: localJdk } : {}),
      ...extraEnv,
    },
    shell: process.platform === "win32",
    stdio: "inherit",
    ...spawnOptions,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("npm", ["run", "build:qa"]);
run("npm", ["run", "android:assets"]);
run("npx", ["cap", "sync", "android"]);
run(gradle, ["assembleDebug", "--no-daemon"], {
  cwd: path.join(root, "android"),
});

copyFileSync(defaultDebugApk, namedDebugApk);
console.log(`APK debug listo: ${namedDebugApk}`);
