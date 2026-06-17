import { spawnSync } from "node:child_process";

const qaHooksEnabled = process.argv.includes("--qa-hooks");

function run(command, args, options = {}) {
  const result = spawnSync(command, args, {
    env: {
      ...process.env,
      VITE_ENABLE_QA_HOOKS: qaHooksEnabled ? "1" : "0",
    },
    shell: process.platform === "win32",
    stdio: "inherit",
    ...options,
  });

  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

run("tsc", ["--noEmit"]);
run("vite", ["build"]);
