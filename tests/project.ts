import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { STARTERS } from "../scripts/starters.ts";

export const root = path.resolve(import.meta.dirname, "..");
export const NAME = "todo-box";

export interface Configuration {
  starter: string;
  site: boolean;
  openSource: boolean;
}

export const CONFIGURATIONS: Configuration[] = STARTERS.flatMap((starter) =>
  [false, true].flatMap((site) =>
    [false, true].map((openSource) => ({ starter, site, openSource })),
  ),
);

export function label({ starter, site, openSource }: Configuration): string {
  return [starter, site && "site", openSource && "open source"].filter(Boolean).join(" + ");
}

export function generate(configuration: Configuration, install: boolean): string {
  const folder = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-")), NAME);
  execFileSync(
    "node",
    [
      path.join(root, "dist/create.js"),
      folder,
      "--starter",
      configuration.starter,
      ...(configuration.site ? ["--site"] : []),
      ...(configuration.openSource
        ? ["--open-source", "--license", "MIT", "--owner", "example"]
        : []),
      ...(install ? [] : ["--no-install"]),
    ],
    // Why: pnpm refuses to change a lockfile when CI is set, which proves the stored one is exact.
    { stdio: "pipe", env: { ...process.env, CI: "1" } },
  );
  return folder;
}

export function textFiles(folder: string): { file: string; text: string }[] {
  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && !entry.parentPath.includes("node_modules"))
    .map((entry) => path.join(entry.parentPath, entry.name))
    .map((file) => ({ file: path.relative(folder, file), bytes: fs.readFileSync(file) }))
    .filter(({ bytes }) => !bytes.subarray(0, 8000).includes(0))
    .map(({ file, bytes }) => ({ file, text: bytes.toString("utf8") }));
}

export function deadLinks(folder: string): string[] {
  const dead: string[] = [];
  for (const { file, text } of textFiles(folder)) {
    if (!file.endsWith(".md")) continue;
    const prose = text.replaceAll(/```[\s\S]*?```/g, "");
    for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (!target || /^([a-z]+:|#|\/)/.test(target)) continue;
      const resolved = path.resolve(folder, path.dirname(file), target.split("#")[0] ?? "");
      if (!fs.existsSync(resolved)) dead.push(`${file} -> ${target}`);
    }
  }
  return dead;
}
