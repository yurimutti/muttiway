import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const asset = path.resolve(
  import.meta.dirname,
  "../skills/code-quality/assets/dependency-cruiser.cjs.template",
);

const packages = ["drizzle-orm", "inversify", "fastify", "react", "zod", "@trpc/server", "@trpc/client"];

const workspace = {
  "@acme/tasks": "libs/tasks/index.ts",
  "@acme/projects": "libs/projects/index.ts",
  "@acme/money": "libs/money/index.ts",
  "@acme/infra-db": "libs/infra/db/index.ts",
  "@acme/infra-logger": "libs/infra/logger/index.ts",
  "@acme/test-utils": "libs/test-utils/index.ts",
  "@acme/server": "apps/server/src/server.ts",
};

// Every import below is one the conventions allow. The tree must pass with no violation.
const allowed: Record<string, string> = {
  "libs/money/index.ts": `export type Money = { cents: number };\nexport const zero: Money = { cents: 0 };\n`,
  "libs/money/tests/money.test.ts": `import { log } from "@acme/infra-logger";\nimport { createTask } from "@acme/tasks";\nexport const probe = [log, createTask];\n`,
  "libs/infra/db/index.ts": `import { sql } from "drizzle-orm";\nexport type Database = { run: typeof sql };\nexport type TaskRow = { id: string };\nexport function insertTask(db: Database, title: string): TaskRow { return { id: String(db) + title }; }\n`,
  "libs/infra/db/tests/queries.test.ts": `import { sql } from "drizzle-orm";\nexport const probe = sql;\n`,
  "libs/infra/logger/index.ts": `import { zero } from "@acme/money";\nexport function log(message: string) { return [message, zero]; }\n`,
  "libs/test-utils/index.ts": `import { sql } from "drizzle-orm";\nimport { insertTask } from "@acme/infra-db";\nexport const testDatabase = [sql, insertTask];\n`,
  "libs/tasks/title-limit.ts": `export const TITLE_LIMIT = 120;\n`,
  "libs/tasks/create-task/create-task.ts": `import type { TaskRow } from "@acme/infra-db";\nimport { log } from "@acme/infra-logger";\nimport { zero } from "@acme/money";\nimport { TITLE_LIMIT } from "../title-limit.ts";\nexport type CreateTaskDeps = { insertTask(title: string): TaskRow };\nexport function createTask(deps: CreateTaskDeps, title: string) { log(String(zero.cents + TITLE_LIMIT)); return deps.insertTask(title); }\n`,
  "libs/tasks/rename-task/rename-task.ts": `import type { CreateTaskDeps } from "../create-task/create-task.ts";\nexport type RenameTaskDeps = CreateTaskDeps;\n`,
  "libs/tasks/index.ts": `export { createTask, type CreateTaskDeps } from "./create-task/create-task.ts";\n`,
  "libs/tasks/tests/create-task.test.ts": `import { sql } from "drizzle-orm";\nimport { insertTask } from "@acme/infra-db";\nimport { listProjects } from "@acme/projects";\nimport { testDatabase } from "@acme/test-utils";\nexport const probe = [sql, insertTask, listProjects, testDatabase];\n`,
  "libs/projects/list-projects/list-projects.ts": `export function listProjects() { return []; }\n`,
  "libs/projects/index.ts": `export { listProjects } from "./list-projects/list-projects.ts";\n`,
  "apps/server/src/composition/container.ts": `import { Container } from "inversify";\nimport { insertTask, type Database } from "@acme/infra-db";\nimport { createTask } from "@acme/tasks";\nexport function buildContainer(db: Database) { return [new Container(), insertTask, createTask, db]; }\n`,
  "apps/server/src/composition/tasks.ts": `import { insertTask, type Database } from "@acme/infra-db";\nimport type { CreateTaskDeps } from "@acme/tasks";\nexport function buildCreateTaskDeps(db: Database): CreateTaskDeps { return { insertTask: (title) => insertTask(db, title) }; }\n`,
  "apps/server/src/routes/tasks.ts": `import { initTRPC } from "@trpc/server";\nimport { createTask, type CreateTaskDeps } from "@acme/tasks";\nexport function tasksRouter(deps: CreateTaskDeps) { return [initTRPC, createTask, deps]; }\n`,
  "apps/server/src/server.ts": `import Fastify from "fastify";\nimport { buildContainer } from "./composition/container.ts";\nimport { tasksRouter } from "./routes/tasks.ts";\nexport type AppRouter = ReturnType<typeof tasksRouter>;\nexport function createApp() { return [Fastify, buildContainer]; }\n`,
  "apps/server/src/main.ts": `import type { Database } from "@acme/infra-db";\nimport { createApp } from "./server.ts";\nexport const started = (db: Database) => [createApp(), db];\n`,
  "apps/server/tests/tasks.test.ts": `import { sql } from "drizzle-orm";\nimport { createApp } from "../src/server.ts";\nexport const probe = [sql, createApp];\n`,
  "apps/web/src/libs/trpc.ts": `export { createTRPCClient } from "@trpc/client";\n`,
  "apps/web/src/api/index.ts": `import type { AppRouter } from "@acme/server";\nimport { createTRPCClient } from "../libs/trpc.ts";\nexport const api = createTRPCClient as unknown as AppRouter;\n`,
  "apps/web/src/tasks/model.ts": `import type { ReactNode } from "react";\nexport type Row = { label: ReactNode };\n`,
  "apps/web/src/tasks/use-tasks.ts": `import { useState } from "react";\nimport { api } from "../api/index.ts";\nexport function useTasks() { return [useState, api]; }\n`,
  "apps/web/src/tasks/index.ts": `export { useTasks } from "./use-tasks.ts";\nexport type { Row } from "./model.ts";\n`,
  "apps/web/src/routes/index.ts": `import { useTasks } from "../tasks/index.ts";\nexport const route = useTasks;\n`,
  "apps/web/src/tasks/screens.ts": `export { useTasks as TasksScreen } from "./use-tasks.ts";\n`,
  "apps/web/src/routes/tasks.ts": `import { TasksScreen } from "../tasks/screens.ts";\nexport const route = TasksScreen;\n`,
};

// One file per forbidden import, with the only rule that must report it.
const forbidden: Record<string, [rule: string, source: string]> = {
  "libs/tasks/create-task/calls-other-module.ts": ["no-cross-module-imports", `import { listProjects } from "@acme/projects";\nexport const probe = listProjects;\n`],
  "libs/tasks/create-task/types-from-other-module.ts": ["no-cross-module-imports", `import type { listProjects } from "@acme/projects";\nexport type Probe = typeof listProjects;\n`],
  "libs/tasks/create-task/reaches-inside-other-module.ts": ["no-cross-module-imports", `import { listProjects } from "../../projects/list-projects/list-projects.ts";\nexport const probe = listProjects;\n`],
  "libs/tasks/create-task/imports-query.ts": ["modules-receive-queries", `import { insertTask } from "@acme/infra-db";\nexport const probe = insertTask;\n`],
  "libs/tasks/create-task/imports-drizzle.ts": ["drizzle-only-in-infra-db", `import { sql } from "drizzle-orm";\nexport const probe = sql;\n`],
  "libs/infra/logger/imports-drizzle.ts": ["drizzle-only-in-infra-db", `import { sql } from "drizzle-orm";\nexport const probe = sql;\n`],
  "apps/server/src/composition/imports-drizzle.ts": ["drizzle-only-in-infra-db", `import { sql } from "drizzle-orm";\nexport const probe = sql;\n`],
  "libs/tasks/create-task/imports-container.ts": ["container-only-in-composition", `import { Container } from "inversify";\nexport const probe = Container;\n`],
  "apps/server/src/composition/tasks-container.ts": ["container-only-in-composition", `import { Container } from "inversify";\nexport const probe = Container;\n`],
  "apps/server/src/routes/imports-container.ts": ["container-only-in-composition", `import { Container } from "inversify";\nexport const probe = Container;\n`],
  "apps/server/tests/rebinds.test.ts": ["container-only-in-composition", `import { Container } from "inversify";\nexport const probe = Container;\n`],
  "apps/web/src/tasks/row-type.ts": ["web-no-database", `import type { TaskRow } from "@acme/infra-db";\nexport type Probe = TaskRow;\n`],
  "apps/web/src/tasks/reads-rows.ts": ["web-no-database", `import { insertTask } from "@acme/infra-db";\nexport const probe = insertTask;\n`],
  "apps/web/tests/rows.test.ts": ["web-no-database", `import { insertTask } from "@acme/infra-db";\nexport const probe = insertTask;\n`],
  "libs/money/types-from-module.ts": ["domain-stays-pure", `import type { CreateTaskDeps } from "@acme/tasks";\nexport type Probe = CreateTaskDeps;\n`],
  "libs/money/types-from-db.ts": ["domain-stays-pure", `import type { TaskRow } from "@acme/infra-db";\nexport type Probe = TaskRow;\n`],
  "libs/money/imports-module.ts": ["domain-stays-pure", `import { createTask } from "@acme/tasks";\nexport const probe = createTask;\n`],
  "libs/money/imports-infra.ts": ["domain-stays-pure", `import { log } from "@acme/infra-logger";\nexport const probe = log;\n`],
  "libs/tasks/create-task/imports-sibling.ts": ["no-intra-module-slice-imports", `import { probe } from "../delete-task/delete-task.ts";\nexport const again = probe;\n`],
  "libs/tasks/delete-task/delete-task.ts": ["", `export const probe = 1;\n`],
  "libs/tasks/create-task/imports-app.ts": ["no-libs-to-apps", `import { createApp } from "../../../apps/server/src/server.ts";\nexport const probe = createApp;\n`],
  "libs/tasks/create-task/imports-framework.ts": ["no-fastify-outside-server", `import Fastify from "fastify";\nexport const probe = Fastify;\n`],
  "libs/infra/logger/imports-module.ts": ["no-infra-to-modules", `import { createTask } from "@acme/tasks";\nexport const probe = createTask;\n`],
  "apps/server/src/routes/imports-infra.ts": ["routes-no-direct-infra", `import { log } from "@acme/infra-logger";\nexport const probe = log;\n`],
  "apps/server/src/routes/imports-module-file.ts": ["routes-no-module-internals", `import { TITLE_LIMIT } from "../../../../libs/tasks/title-limit.ts";\nexport const probe = TITLE_LIMIT;\n`],
  "apps/web/src/routes/skips-facade.ts": ["web-facade-only-for-third-party-clients", `import { createTRPCClient } from "@trpc/client";\nexport const probe = createTRPCClient;\n`],
  "apps/web/src/routes/reaches-inside.ts": ["web-vertical-index-only", `import { useTasks } from "../tasks/use-tasks.ts";\nexport const probe = useTasks;\n`],
  "apps/web/src/tasks/policy.ts": ["area-contracts-stay-react-free", `import { useState } from "react";\nexport const probe = useState;\n`],
};

function write(root: string, file: string, content: string) {
  const target = path.join(root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function project(files: Record<string, string>, domainLibraryNames = ["money"]): string {
  const root = mkdtempSync(path.join(tmpdir(), "import-rules-"));
  for (const [file, content] of Object.entries(files)) write(root, file, content);
  // Why: a real package publishes from dist/, and the rules once dropped every such package from the graph.
  for (const name of packages) {
    write(root, `node_modules/${name}/package.json`, JSON.stringify({ name, main: "dist/index.js" }));
    write(root, `node_modules/${name}/dist/index.js`, "module.exports = {};\n");
  }
  const paths = Object.fromEntries(
    Object.entries(workspace).map(([name, file]) => [name, [`./${file}`]]),
  );
  write(
    root,
    "tsconfig.json",
    JSON.stringify({
      compilerOptions: {
        module: "esnext",
        moduleResolution: "bundler",
        allowImportingTsExtensions: true,
        noEmit: true,
        paths,
      },
    }),
  );
  const shipped = "const domainLibraryNames = [];";
  const source = readFileSync(asset, "utf8");
  assert.ok(source.includes(shipped), "the asset ships with no domain library named");
  const config = source.replace(
    shipped,
    `const domainLibraryNames = ${JSON.stringify(domainLibraryNames)};`,
  );
  write(root, ".dependency-cruiser.cjs", config);
  return root;
}

function violations(root: string): string[] {
  const run = spawnSync(
    "npx",
    [
      "--yes",
      "--package=dependency-cruiser@18.9.1",
      "--package=typescript@6.0.3",
      "depcruise",
      "apps",
      "libs",
      "--config",
      ".dependency-cruiser.cjs",
      "--output-type",
      "json",
    ],
    { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
  assert.ok(run.stdout.startsWith("{"), `dependency-cruiser did not run: ${run.stderr || run.stdout}`);
  const report = JSON.parse(run.stdout) as {
    summary: { violations: { from: string; rule: { name: string } }[] };
  };
  return report.summary.violations.map(({ from, rule }) => `${rule.name}: ${from}`).toSorted();
}

test("the import rules accept every import the conventions allow", () => {
  const root = project(allowed);
  try {
    assert.deepEqual(violations(root), []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("the import rules report each forbidden import, under its own rule and no other", () => {
  const sources = Object.fromEntries(
    Object.entries(forbidden).map(([file, [, source]]) => [file, source]),
  );
  const root = project({ ...allowed, ...sources });
  try {
    const expected = Object.entries(forbidden)
      .filter(([, [rule]]) => rule !== "")
      .map(([file, [rule]]) => `${rule}: ${file}`)
      .toSorted();
    assert.deepEqual(violations(root), expected);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("a library the asset does not name as a domain library is held to the business module rules", () => {
  const root = project(allowed, []);
  try {
    assert.deepEqual(violations(root), [
      "no-cross-module-imports: libs/tasks/create-task/create-task.ts",
      "no-infra-to-modules: libs/infra/logger/index.ts",
    ]);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
