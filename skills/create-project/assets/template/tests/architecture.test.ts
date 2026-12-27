import { execFileSync } from "node:child_process";
import {
  globSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { createRequire } from "node:module";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "..");
const config = path.join(root, ".dependency-cruiser.cjs");
const { forbidden }: { forbidden: { name: string }[] } = createRequire(import.meta.url)(
  config,
);

const ORDER = "libs/modules/orders/place-order/place-order.ts";

const FORBIDDEN: Record<string, [file: string, statement: string]> = {
  "libs-never-import-apps": [
    "libs/infra/db/x.ts",
    'import "../../../apps/api/src/router.ts";',
  ],
  "module-public-surface": ["apps/api/src/x.ts", `import "../../../${ORDER}";`],
  "modules-stay-independent": [
    "libs/modules/payments/x.ts",
    'import "../orders/index.ts";',
  ],
  "slices-stay-independent": [
    "libs/modules/orders/list-orders/x.ts",
    'import "../place-order/place-order.ts";',
  ],
  "modules-know-no-framework": ["libs/modules/orders/x.ts", 'import "fastify";'],
  "infra-knows-no-business": [
    "libs/infra/db/x.ts",
    'import "../../modules/orders/index.ts";',
  ],
  "ui-knows-no-business": ["libs/ui/src/x.ts", 'import "../../infra/db/index.ts";'],
  "backend-knows-no-ui": ["apps/api/src/x.ts", 'import "../../../libs/ui/src/button.ts";'],
  "only-composition-wires": [
    "apps/api/src/transport/x.ts",
    'import "../../../../libs/infra/db/index.ts";',
  ],
  "container-stays-in-composition": ["libs/modules/orders/x.ts", 'import "inversify";'],
  "apps-share-types-only": ["apps/other/src/x.ts", 'import { a } from "@acme/api"; a;'],
  "only-the-router-type-is-shared": [
    "apps/other/src/x.ts",
    'import type { Env } from "../../api/src/env.ts"; export type E = Env;',
  ],
  "frontends-use-no-server-code": [
    "apps/other/src/x.ts",
    'import "../../../libs/infra/db/index.ts";',
  ],
  "feature-public-surface": ["apps/other/src/x.ts", 'import "./features/a/screen.ts";'],
  "features-use-public-surfaces": [
    "apps/other/src/features/b/x.ts",
    'import "../a/screen.ts";',
  ],
  "no-cycles": ["apps/other/src/x.ts", 'import "./x.ts";'],
};

const TREE: Record<string, string> = {
  "tsconfig.json": "{}",
  [ORDER]: "export const a = 1;",
  "libs/modules/orders/index.ts": "export const a = 1;",
  "libs/infra/db/index.ts": "export const a = 1;",
  "libs/ui/src/button.ts": "export const a = 1;",
  "apps/api/package.json":
    '{ "name": "@acme/api", "exports": { ".": { "types": "./src/router.ts" } } }',
  "apps/api/src/router.ts": "export const a = 1;",
  "apps/api/src/env.ts": "export interface Env { a: 1 }",
  "apps/other/src/features/a/index.ts": "export const a = 1;",
  "apps/other/src/features/a/screen.ts": "export const a = 1;",
};

const folders: string[] = [];
afterAll(() => {
  for (const folder of folders) rmSync(folder, { recursive: true, force: true });
});

function brokenRules(extra: [string, string][]): string[] {
  const cwd = mkdtempSync(path.join(tmpdir(), "architecture-"));
  folders.push(cwd);
  for (const [file, content] of [...Object.entries(TREE), ...extra]) {
    mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true });
    writeFileSync(path.join(cwd, file), content);
  }
  mkdirSync(path.join(cwd, "node_modules/@acme"), { recursive: true });
  symlinkSync(path.join(cwd, "apps/api"), path.join(cwd, "node_modules/@acme/api"));
  const output = execFileSync(
    path.join(root, "node_modules/.bin/depcruise"),
    ["--config", config, "--output-type", "json", "--no-cache", "apps", "libs"],
    { cwd, encoding: "utf8" },
  );
  const report: { summary: { violations: { rule: { name: string } }[] } } =
    JSON.parse(output);
  return report.summary.violations.map((violation) => violation.rule.name);
}

describe("architecture rules", () => {
  it("has a forbidden import for every rule", () => {
    expect(Object.keys(FORBIDDEN).toSorted()).toEqual(
      forbidden.map((r) => r.name).toSorted(),
    );
  });

  it("accepts a tree that breaks nothing", () => {
    expect(
      brokenRules([["apps/other/src/x.ts", 'import "./features/a/index.ts";']]),
    ).toEqual([]);
  });

  it.each(Object.entries(FORBIDDEN))("%s rejects its forbidden import", (rule, probe) => {
    expect(brokenRules([probe])).toContain(rule);
  });
});

it("groups code by domain, not by technical kind", () => {
  const buckets = "components,hooks,utils,helpers,services,shared,common";
  expect(globSync(`{apps,libs}/**/src/**/{${buckets}}/*`, { cwd: root })).toEqual([]);
  expect(globSync(`libs/modules/**/{${buckets}}/*`, { cwd: root })).toEqual([]);
});
