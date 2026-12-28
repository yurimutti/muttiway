import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { CONFIGURATIONS, flags, lockfileName } from "./configurations.ts";

const root = path.resolve(import.meta.dirname, "..");
const chosen = process.argv.slice(2);
const done = new Set<string>();

for (const configuration of CONFIGURATIONS) {
  const name = lockfileName(configuration);
  if (done.has(name) || !chosen.every((word) => name.includes(word))) continue;
  done.add(name);
  const folder = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-")), "acme");
  execFileSync(
    "node",
    [
      path.join(root, "scripts/create.ts"),
      folder,
      "--no-install",
      ...flags({ ...configuration, openSource: false }),
    ],
    { stdio: "inherit" },
  );
  execFileSync("pnpm", ["install", "--lockfile-only"], { cwd: folder, stdio: "inherit" });
  fs.copyFileSync(
    path.join(folder, "pnpm-lock.yaml"),
    path.join(root, "starters/lockfiles", `${name}.yaml`),
  );
  fs.rmSync(path.dirname(folder), { recursive: true });
}
