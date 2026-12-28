#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";

const USAGE = `Usage: node create.ts <folder> [options]

  --name <name>    package scope and database name (default: the folder's name)
  --web <choice>   the product's frontend: vite, next or none (required)
  --site           add a static public site
  --open-source    add an MIT licence and the community files`;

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
        site: { type: "boolean", default: false },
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
const web = values.web ?? "";
if (!["vite", "next", "none"].includes(web)) fail("Choose --web vite, next or none.");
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
if (web === "next") {
  fs.rmSync(path.join(target, "apps/web"), { recursive: true });
  fs.cpSync(path.join(assets, "web-next"), path.join(target, "apps/web"), {
    recursive: true,
  });
}
if (values["open-source"]) {
  fs.cpSync(path.join(assets, "open-source"), target, { recursive: true });
}

const parts = {
  web: web !== "none",
  vite: web === "vite",
  next: web === "next" || values.site,
  site: values.site,
  ui: web !== "none" || values.site,
  "open-source": values["open-source"],
};
const optional = [
  { folder: "apps/web", script: "dev:web", kept: parts.web },
  { folder: "apps/site", script: "dev:site", kept: parts.site },
  { folder: "libs/ui", script: "ui:add", kept: parts.ui },
];

const manifest = path.join(target, "package.json");
const packageJson = JSON.parse(fs.readFileSync(manifest, "utf8"));
for (const { folder: unused, script, kept } of optional) {
  if (kept) continue;
  fs.rmSync(path.join(target, unused), { recursive: true });
  delete packageJson.scripts[script];
}
if (values["open-source"]) packageJson.license = "MIT";
fs.writeFileSync(manifest, JSON.stringify(packageJson, null, 2));

const git = spawnSync("git", ["config", "user.name"], { encoding: "utf8" });
const author = git.stdout?.trim() || `the ${name} contributors`;

const files = fs
  .readdirSync(target, { recursive: true, withFileTypes: true })
  .filter((entry) => entry.isFile())
  .map((entry) => path.join(entry.parentPath, entry.name));

for (const file of files) {
  let text = fs.readFileSync(file, "utf8");
  for (const [part, kept] of Object.entries(parts)) {
    const block = new RegExp(`<!-- ${part} -->\\n([^]*?)<!-- /${part} -->\\n`, "g");
    text = text.replaceAll(block, kept ? "$1" : "");
  }
  text = text
    .replaceAll("acme", name)
    .replaceAll("{{year}}", String(new Date().getFullYear()))
    .replaceAll("{{author}}", author);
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
if (values["open-source"]) {
  console.log(`LICENSE is MIT, in the name of ${author}. Check both before publishing.`);
}
