#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE = `Usage: node create.ts <folder> [options]

  --name <name>    package scope and database name (default: the folder's name)
  --web <choice>   vite, next, both or none (required)
  --open-source    add CONTRIBUTING, SECURITY and issue templates`;

function fail(message: string): never {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(1);
}

function readOptions() {
  try {
    return parseArgs({
      allowPositionals: true,
      options: {
        name: { type: "string" },
        web: { type: "string" },
        "open-source": { type: "boolean", default: false },
      },
    });
  } catch (error) {
    return fail(error instanceof Error ? error.message : String(error));
  }
}

const { values, positionals } = readOptions();
const [folder, ...extra] = positionals;
if (!folder || extra.length > 0) fail("Give one folder.");

const target = path.resolve(folder);
const name = values.name ?? path.basename(target);
const choices: Record<string, string[]> = {
  vite: ["web"],
  next: ["site"],
  both: ["web", "site"],
  none: [],
};
const frontends = choices[values.web ?? ""];

if (!frontends) fail("Choose --web vite, next, both or none.");
if (!/^[a-z][a-z0-9-]*$/.test(name)) {
  fail(`"${name}" is not a valid name. Use lowercase letters, digits and hyphens.`);
}
const isFresh =
  !fs.existsSync(target) || fs.readdirSync(target).every((entry) => entry === ".git");
if (!isFresh) {
  fail(`${target} is not empty.`);
}

const assets = path.resolve(import.meta.dirname, "../assets");
fs.cpSync(path.join(assets, "template"), target, { recursive: true });
if (values["open-source"]) {
  fs.cpSync(path.join(assets, "open-source"), target, { recursive: true });
}

const optionalFolders = { web: "apps/web", site: "apps/site", ui: "libs/ui" };
const kept = frontends.length > 0 ? [...frontends, "ui"] : [];
const dropped = Object.entries(optionalFolders).filter(([part]) => !kept.includes(part));
for (const [, folderName] of dropped) {
  fs.rmSync(path.join(target, folderName), { recursive: true });
}

const files = fs
  .readdirSync(target, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.join(entry.parentPath, entry.name));

for (const file of files) {
  let text = fs.readFileSync(file, "utf8");
  for (const [part] of dropped) {
    text = text.replaceAll(
      new RegExp(`<!-- ${part} -->\\n[^]*?<!-- /${part} -->\\n`, "g"),
      "",
    );
  }
  text = text.replaceAll(/<!-- \/?(?:web|site|ui) -->\n/g, "").replaceAll("acme", name);
  fs.writeFileSync(file, text);
}

function run(command: string, ...args: string[]) {
  const { status, error } = spawnSync(command, args, { cwd: target, stdio: "inherit" });
  if (status === 0) return;
  console.error(
    `\n"${command} ${args.join(" ")}" failed${error ? `: ${error.message}` : ""}.`,
  );
  console.error(`The files are in ${target}. Fix the cause and run it again there.`);
  process.exit(1);
}

run("git", "init", "--quiet", "--initial-branch=main");
run("pnpm", "install");
run("pnpm", "fmt");

console.log(`\nCreated ${target}`);
console.log("Next: README.md starts it, and `pnpm check` verifies it.");
if (values["open-source"])
  console.log("Still yours to choose: a LICENSE and a code of conduct.");
