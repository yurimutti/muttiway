#!/usr/bin/env node
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { parseArgs } from "node:util";
import Handlebars from "handlebars";
import { lockfileName } from "./configurations.ts";
import { BACKENDS, DATABASES, FRONTENDS } from "./starters.ts";

const starters = path.resolve(import.meta.dirname, "../starters");
const licences = fs
  .readdirSync(path.join(starters, "licenses"))
  .map((file) => path.basename(file, ".txt.hbs"));

const USAGE = `Usage: muttiway <folder> [options]

  --frontend <name>   the product frontend: ${FRONTENDS.join(", ")}
  --backend <name>    the API: ${BACKENDS.join(", ")}
  --database <name>   persistence, with a backend: ${DATABASES.join(", ")}
                      A frontend with a backend is a full-stack project,
                      and needs the database.
  --name <name>       package scope, database name and environment prefix
                      (default: the folder's name)
  --site              add the static public site, with a frontend
  --open-source       add the files a public repository needs
  --license <id>      SPDX identifier, required with --open-source
                      (full text included for: ${licences.join(", ")})
  --owner <name>      GitHub user or organisation, required with --open-source
  --no-install        write the files only: no git init, install or format`;

function fail(message: string): never {
  console.error(`${message}\n\n${USAGE}`);
  process.exit(1);
}

function readOptions() {
  try {
    return parseArgs({
      allowPositionals: true,
      allowNegative: true,
      options: {
        frontend: { type: "string" },
        backend: { type: "string" },
        database: { type: "string" },
        name: { type: "string" },
        site: { type: "boolean", default: false },
        "open-source": { type: "boolean", default: false },
        license: { type: "string" },
        owner: { type: "string" },
        install: { type: "boolean", default: true },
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
const { frontend, backend, database } = values;
const site = values.site;
const openSource = values["open-source"];

function check(option: string, value: string | undefined, choices: string[]) {
  if (value !== undefined && !choices.includes(value)) {
    fail(`Choose --${option} ${choices.join(", ")}.`);
  }
}
check("frontend", frontend, FRONTENDS);
check("backend", backend, BACKENDS);
check("database", database, DATABASES);
if (!frontend && !backend) fail("Choose --frontend, --backend or both.");
if (database && !backend) fail("--database needs --backend.");
if (frontend && backend && !database) fail("A frontend with a backend needs --database.");
if (site && !frontend) fail("--site needs --frontend.");
if (!/^[a-z][a-z0-9-]*$/.test(name)) {
  fail(`"${name}" is not a valid name. Use lowercase letters, digits and hyphens.`);
}
if (openSource && !(values.license && values.owner)) {
  fail("--open-source needs --license and --owner. Ask the user for both.");
}
if (fs.existsSync(target) && fs.readdirSync(target).some((entry) => entry !== ".git")) {
  fail(`${target} is not empty.`);
}

const layers = [
  "base",
  backend && `backend/${backend}`,
  database && `database/${database}`,
  frontend && "frontend/react",
  frontend && `frontend/${frontend}`,
  frontend && backend && "integrations/react-trpc",
  site && "addons/site",
  site && backend && "integrations/site-product",
  openSource && "addons/open-source",
].filter((layer) => typeof layer === "string");
for (const layer of layers) {
  fs.cpSync(path.join(starters, layer), target, {
    recursive: true,
    filter: (source) => path.basename(source) !== ".DS_Store",
  });
}

const lockfile = path.join(
  starters,
  "lockfiles",
  `${lockfileName({ frontend, backend, database, site, openSource })}.yaml`,
);
if (fs.existsSync(lockfile)) fs.copyFileSync(lockfile, path.join(target, "pnpm-lock.yaml"));

const licenceText = path.join(starters, "licenses", `${values.license}.txt.hbs`);
const hasLicenceText = openSource && fs.existsSync(licenceText);
if (hasLicenceText) fs.copyFileSync(licenceText, path.join(target, "LICENSE.hbs"));

const git = spawnSync("git", ["config", "user.name"], { encoding: "utf8" });
const context = {
  frontend: Boolean(frontend),
  backend: Boolean(backend),
  database: Boolean(database),
  fullstack: Boolean(frontend && backend),
  capture: Boolean(site && backend),
  vite: frontend === "vite",
  nextjs: frontend === "nextjs",
  tanstackStart: frontend === "tanstack-start",
  site,
  openSource,
  license: values.license ?? "",
  owner: values.owner ?? "",
  author: git.stdout?.trim() || `the ${name} contributors`,
  year: new Date().getFullYear(),
};

const pascalName = name
  .split("-")
  .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
  .join("");
const constantName = name.replaceAll("-", "_").toUpperCase();

function rename(text: string): string {
  return text
    .replaceAll("ACME", constantName)
    .replaceAll("Acme", pascalName)
    .replaceAll("acme", name);
}

const DOTFILES: Record<string, string> = { _gitignore: ".gitignore", _npmrc: ".npmrc" };

function walk() {
  return fs.readdirSync(target, { recursive: true, withFileTypes: true });
}

for (const entry of walk().filter((entry) => entry.isFile())) {
  let file = path.join(entry.parentPath, entry.name);
  const bytes = fs.readFileSync(file);
  if (bytes.subarray(0, 8000).includes(0)) continue;
  let text = bytes.toString("utf8");
  if (entry.name.endsWith(".hbs")) {
    text = Handlebars.compile(text, { noEscape: true, strict: true })(context);
    fs.rmSync(file);
    file = file.slice(0, -".hbs".length);
  }
  if (entry.name === "pnpm-lock.yaml") text = text.replaceAll("@acme/", `@${name}/`);
  else if (path.basename(file) !== "LICENSE") text = rename(text);
  fs.writeFileSync(file, text);
}

for (const entry of walk().toReversed()) {
  const renamed = DOTFILES[entry.name] ?? rename(entry.name);
  if (renamed === entry.name) continue;
  fs.renameSync(path.join(entry.parentPath, entry.name), path.join(entry.parentPath, renamed));
}

for (const entry of walk()) {
  if (entry.name !== "package.json") continue;
  const file = path.join(entry.parentPath, entry.name);
  // Why: a conditional line in a package.json template ends with a comma, and may be the last one kept.
  const packageJson = JSON.parse(
    fs.readFileSync(file, "utf8").replaceAll(/,(\s*[}\]])/g, "$1"),
  );
  for (const group of ["dependencies", "devDependencies"]) {
    if (!packageJson[group]) continue;
    packageJson[group] = Object.fromEntries(
      Object.entries(packageJson[group]).sort(([a], [b]) => (a < b ? -1 : 1)),
    );
  }
  fs.writeFileSync(file, `${JSON.stringify(packageJson, null, 2)}\n`);
}

function link(from: string, to: string) {
  fs.mkdirSync(path.dirname(from), { recursive: true });
  fs.symlinkSync(to, from);
}

for (const entry of walk()) {
  if (entry.name === "AGENTS.md") link(path.join(entry.parentPath, "CLAUDE.md"), "AGENTS.md");
}
for (const skill of fs.readdirSync(path.join(target, ".agents/skills"))) {
  for (const vendor of [".claude", ".cursor"]) {
    link(path.join(target, vendor, "skills", skill), `../../.agents/skills/${skill}`);
  }
}

function run(command: string, ...args: string[]) {
  const { status, error } = spawnSync(command, args, { cwd: target, stdio: "inherit" });
  if (status === 0) return;
  console.error(`\n"${command} ${args.join(" ")}" failed${error ? `: ${error.message}` : ""}.`);
  console.error(`The files are in ${target}. Fix the cause and run it again there.`);
  process.exit(1);
}

if (values.install) {
  run("git", "init", "--quiet", "--initial-branch=main");
  run("pnpm", "install");
  run("pnpm", "fmt");
}

console.log(`\nCreated ${target}`);
console.log("Next: README.md starts it, and `pnpm check` verifies it.");
if (hasLicenceText) {
  console.log(
    `LICENSE is ${values.license}. Check it, and the copyright holder, before publishing.`,
  );
}
if (openSource && !hasLicenceText) {
  console.log(
    `No LICENSE file was written: add the official text of ${values.license} before publishing.`,
  );
}
