import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";

const root = process.cwd();
const androidRoot = path.join(root, "android");
const localJdk = path.join(root, ".tools", "jdk21", "jdk-21.0.11+10");
const keytool = path.join(
  existsSync(localJdk) ? localJdk : process.env.JAVA_HOME ?? "",
  "bin",
  process.platform === "win32" ? "keytool.exe" : "keytool",
);
const keystoreDir = path.join(androidRoot, "keystores");
const keystoreFile = path.join(keystoreDir, "once-crema-upload.jks");
const propertiesFile = path.join(androidRoot, "keystore.properties");
const alias = "once-crema-upload";

function secret() {
  return randomBytes(24).toString("base64url");
}

if (existsSync(keystoreFile) || existsSync(propertiesFile)) {
  console.log("Release upload key already exists. Nothing was overwritten.");
  process.exit(0);
}

if (!existsSync(keytool)) {
  console.error("keytool was not found. Install JDK 21 or recreate .tools/jdk21.");
  process.exit(1);
}

mkdirSync(keystoreDir, { recursive: true });

const storePassword = secret();
const keyPassword = storePassword;
const result = spawnSync(
  keytool,
  [
    "-genkeypair",
    "-v",
    "-keystore",
    keystoreFile,
    "-storepass",
    storePassword,
    "-keypass",
    keyPassword,
    "-alias",
    alias,
    "-keyalg",
    "RSA",
    "-keysize",
    "2048",
    "-validity",
    "10000",
    "-dname",
    "CN=gravitU, OU=Indie, O=Gravity Crema, L=Lima, ST=Lima, C=PE",
  ],
  {
    shell: false,
    stdio: "inherit",
  },
);

if (result.status !== 0) {
  process.exit(result.status ?? 1);
}

writeFileSync(
  propertiesFile,
  [
    "storeFile=keystores/once-crema-upload.jks",
    `storePassword=${storePassword}`,
    `keyAlias=${alias}`,
    `keyPassword=${keyPassword}`,
    "",
  ].join("\n"),
);

console.log("Created android/keystore.properties and android/keystores/once-crema-upload.jks.");
console.log("Back them up securely before using this key for a real Play release.");
