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
const keystoreProperties = path.join(root, "android", "keystore.properties");
const gradle = process.platform === "win32" ? ".\\gradlew.bat" : "./gradlew";
const defaultReleaseBundle = path.join(
  root,
  "android",
  "app",
  "build",
  "outputs",
  "bundle",
  "release",
  "app-release.aab",
);
const namedReleaseBundle = path.join(
  root,
  "android",
  "app",
  "build",
  "outputs",
  "bundle",
  "release",
  "gravitU-release-v1.0.0-code3.aab",
);

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    cwd: root,
    env: {
      ...process.env,
      ...(localJdk && existsSync(localJdk) ? { JAVA_HOME: localJdk } : {}),
    },
    shell: process.platform === "win32",
    stdio: "inherit",
    ...options,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

if (!existsSync(keystoreProperties)) {
  console.error("Missing android/keystore.properties.");
  console.error("Run npm run android:release-key or create it from android/keystore.example.properties.");
  process.exit(1);
}

run("npm", ["run", "build"]);
run("npm", ["run", "android:assets"]);
run("npx", ["cap", "sync", "android"]);
run(gradle, ["bundleRelease", "--no-daemon"], {
  cwd: path.join(root, "android"),
});

copyFileSync(defaultReleaseBundle, namedReleaseBundle);
console.log(`AAB release listo: ${namedReleaseBundle}`);
