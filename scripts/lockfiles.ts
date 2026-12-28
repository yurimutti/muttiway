import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { STARTERS } from "./starters.ts";

const root = path.resolve(import.meta.dirname, "..");
const chosen = process.argv.slice(2);

for (const starter of chosen.length > 0 ? chosen : STARTERS) {
  for (const site of [false, true]) {
    const name = `${starter}${site ? "-site" : ""}`;
    const folder = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-")), "acme");
    execFileSync(
      "node",
      [
        path.join(root, "scripts/create.ts"),
        folder,
        "--starter",
        starter,
        "--no-install",
        ...(site ? ["--site"] : []),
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
}
