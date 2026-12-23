import { spawnSync } from "node:child_process";
import { cpSync, existsSync } from "node:fs";
import { resolve } from "node:path";

process.env.NEXT_TELEMETRY_DISABLED = "1";

for (const args of [[resolve("node_modules/prisma/build/index.js"), "generate"], [resolve("node_modules/next/dist/bin/next"), "build"]]) {
  const result = spawnSync(process.execPath, args, { stdio: "inherit", shell: false });
  if (result.error) {
    console.error(result.error);
    process.exit(1);
  }
  if (result.status !== 0) process.exit(result.status ?? 1);
}

const standalone = resolve(".next/standalone");
if (existsSync(standalone) && existsSync(resolve(".next/static"))) {
  cpSync(resolve(".next/static"), resolve(standalone, ".next/static"), { recursive: true, force: true });
}
if (existsSync(standalone) && existsSync(resolve("public"))) {
  cpSync(resolve("public"), resolve(standalone, "public"), { recursive: true, force: true });
}
