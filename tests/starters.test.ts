import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { CONFIGURATIONS, label, lockfileName } from "../scripts/configurations.ts";
import { NAME, deadLinks, generate, root, textFiles } from "./project.ts";

const turboCache = fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-turbo-"));

function snapshot(folder: string): Record<string, string> {
  return Object.fromEntries(
    fs
      .readdirSync(folder, { recursive: true, withFileTypes: true })
      .filter((entry) => !entry.isDirectory())
      .map((entry) => path.join(entry.parentPath, entry.name))
      .map((file) => [
        path.relative(folder, file),
        fs.lstatSync(file).isSymbolicLink()
          ? `link:${fs.readlinkSync(file)}`
          : fs.readFileSync(file, "base64"),
      ]),
  );
}

test("the distributed JavaScript is built from the current source", () => {
  const fresh = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-")), "create.js");
  execFileSync("node", [path.join(root, "scripts/build.ts"), fresh]);
  assert.equal(
    fs.readFileSync(path.join(root, "dist/create.js"), "utf8"),
    fs.readFileSync(fresh, "utf8"),
    "run `pnpm build`",
  );
});

test("every configuration has a lockfile", () => {
  for (const configuration of CONFIGURATIONS) {
    const lockfile = `${lockfileName(configuration)}.yaml`;
    assert.ok(fs.existsSync(path.join(root, "starters/lockfiles", lockfile)), lockfile);
  }
});

test("the generator refuses what it cannot build", () => {
  const folder = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-")), NAME);
  const run = (...args: string[]) =>
    spawnSync("node", [path.join(root, "dist/create.js"), ...args], { encoding: "utf8" });
  assert.match(run(folder).stderr, /Choose --frontend, --backend or both/);
  assert.match(run(folder, "--frontend", "angular").stderr, /Choose --frontend/);
  assert.match(run(folder, "--database", "postgres-drizzle").stderr, /Choose --frontend, --backend/);
  assert.match(run(folder, "--frontend", "vite", "--backend", "fastify").stderr, /needs --database/);
  assert.match(run(folder, "--backend", "fastify", "--site").stderr, /--site needs --frontend/);
  assert.match(run(folder, "--frontend", "vite", "--open-source").stderr, /needs --license/);
  assert.match(run(folder, "--frontend", "vite", "--name", "Todo Box").stderr, /not a valid name/);
  assert.equal(fs.existsSync(folder), false);
});

for (const configuration of CONFIGURATIONS) {
  test(`${label(configuration)}: the same options give the same files`, () => {
    assert.deepEqual(
      snapshot(generate(configuration, false)),
      snapshot(generate(configuration, false)),
    );
  });

  test(`${label(configuration)}: the project is complete and passes its own checks`, () => {
    const folder = generate(configuration, true);
    const files = textFiles(folder);
    const names = fs.readdirSync(folder, { recursive: true }).map(String);

    assert.deepEqual(
      names.filter((name) => /\.hbs$|(^|\/)_(gitignore|npmrc)$|acme/i.test(name)),
      [],
      "template names left behind",
    );
    assert.deepEqual(
      files
        .filter(({ file }) => file !== "pnpm-lock.yaml")
        .filter(({ text }) => /acme|\{\{[#/]if|\{\{else\}\}/i.test(text))
        .map(({ file }) => file),
      [],
      "template text left behind",
    );
    assert.doesNotMatch(fs.readFileSync(path.join(folder, "pnpm-lock.yaml"), "utf8"), /@acme\//);
    assert.deepEqual(deadLinks(folder), [], "links to files that do not exist");

    for (const name of names.filter((name) => path.basename(name) === "AGENTS.md")) {
      if (name.includes("node_modules")) continue;
      const link = path.join(folder, path.dirname(name), "CLAUDE.md");
      assert.equal(fs.readlinkSync(link), "AGENTS.md");
    }
    for (const skill of fs.readdirSync(path.join(folder, ".agents/skills"))) {
      for (const vendor of [".claude", ".cursor"]) {
        assert.ok(fs.existsSync(path.join(folder, vendor, "skills", skill, "SKILL.md")));
      }
    }

    for (const [folderName, expected] of [
      ["apps/web", Boolean(configuration.frontend)],
      ["libs/ui", Boolean(configuration.frontend)],
      ["apps/server", Boolean(configuration.backend)],
      ["libs/infra/db", Boolean(configuration.database)],
      ["libs/tasks", Boolean(configuration.database)],
      ["apps/site", configuration.site],
    ] as const) {
      assert.equal(fs.existsSync(path.join(folder, folderName)), expected, folderName);
    }
    for (const file of ["LICENSE", "CONTRIBUTING.md", "SECURITY.md"]) {
      assert.equal(fs.existsSync(path.join(folder, file)), configuration.openSource, file);
    }
    assert.equal(fs.existsSync(path.join(folder, ".git")), true);

    for (const script of ["check", "fmt:check", "test", "build"]) {
      const { status, stdout, stderr } = spawnSync("pnpm", [script], {
        cwd: folder,
        encoding: "utf8",
        maxBuffer: 256 * 1024 * 1024,
        env: { ...process.env, TURBO_CACHE_DIR: turboCache, FORCE_COLOR: "0" },
      });
      assert.equal(status, 0, `pnpm ${script} failed in ${folder}\n${(stdout + stderr).slice(-4000)}`);
    }
    fs.rmSync(path.dirname(folder), { recursive: true });
  });
}
