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

const PLACE_ORDER = "libs/orders/place-order/place-order.ts";

const FORBIDDEN: Record<string, [file: string, statement: string]> = {
  "libs-never-import-apps": [
    "libs/infra/db/x.ts",
    'import "../../../apps/server/src/router.ts";',
  ],
  "module-public-surface": [
    "apps/server/src/composition/x.ts",
    `import "../../../../${PLACE_ORDER}";`,
  ],
  "modules-stay-independent": ["libs/billing/x.ts", 'import "../orders/index.ts";'],
  "slices-stay-independent": [
    "libs/orders/list-orders/x.ts",
    'import "../place-order/place-order.ts";',
  ],
  "modules-declare-what-they-need": [
    "libs/orders/x.ts",
    'import type { a } from "../infra/db/index.ts"; export type A = typeof a;',
  ],
  "modules-know-no-framework": ["libs/orders/x.ts", 'import "fastify";'],
  "infra-knows-no-business": ["libs/infra/db/x.ts", 'import "../../orders/index.ts";'],
  "ui-knows-no-business": ["libs/ui/src/x.ts", 'import "../../infra/db/index.ts";'],
  "backend-knows-no-ui": ["libs/orders/x.ts", 'import "../ui/src/button.ts";'],
  "only-composition-wires": [
    "apps/server/src/routes/x.ts",
    'import "../../../../libs/orders/index.ts";',
  ],
  "container-stays-in-composition": ["apps/server/src/x.ts", 'import "inversify";'],
  "apps-share-types-only": [
    "apps/other/src/api/x.ts",
    'import { a } from "@acme/server"; a;',
  ],
  "only-the-router-type-is-shared": [
    "apps/other/src/api/x.ts",
    'import type { Env } from "../../../server/src/env.ts"; export type E = Env;',
  ],
  "only-src-api-knows-the-server": [
    "apps/other/src/orders/x.ts",
    'import type { a } from "@acme/server"; export type A = typeof a;',
  ],
  "frontends-use-no-server-code": [
    "apps/other/src/x.ts",
    'import "../../../libs/infra/db/index.ts";',
  ],
  "vertical-public-surface": [
    "apps/other/src/routes/x.ts",
    'import "../orders/screen.ts";',
  ],
  "no-cycles": ["apps/other/src/x.ts", 'import "./x.ts";'],
};

const ALLOWED: [file: string, statement: string][] = [
  ["apps/other/src/routes/x.ts", 'import "../orders/index.ts";'],
  ["apps/other/src/router.ts", 'import "./routes/index.ts";'],
  [
    "apps/other/src/api/x.ts",
    'import type { a } from "@acme/server"; export type A = typeof a;',
  ],
  [
    "apps/server/src/composition/x.ts",
    'import "inversify"; import "../../../../libs/orders/index.ts"; import "../../../../libs/infra/db/index.ts";',
  ],
  ["libs/orders/list-orders/x.ts", 'import "../order-limit.ts";'],
];

const TREE: Record<string, string> = {
  "tsconfig.json": "{}",
  [PLACE_ORDER]: "export const a = 1;",
  "libs/orders/index.ts": "export const a = 1;",
  "libs/orders/order-limit.ts": "export const a = 1;",
  "libs/infra/db/index.ts": "export const a = 1;",
  "libs/ui/src/button.ts": "export const a = 1;",
  "apps/server/package.json":
    '{ "name": "@acme/server", "exports": { ".": { "types": "./src/router.ts" } } }',
  "apps/server/src/router.ts": "export const a = 1;",
  "apps/server/src/env.ts": "export interface Env { a: 1 }",
  "apps/other/src/routes/index.ts": "export const a = 1;",
  "apps/other/src/orders/index.ts": "export const a = 1;",
  "apps/other/src/orders/screen.ts": "export const a = 1;",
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
  symlinkSync(path.join(cwd, "apps/server"), path.join(cwd, "node_modules/@acme/server"));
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

  it("accepts every import the architecture needs", () => {
    expect(brokenRules(ALLOWED)).toEqual([]);
  });

  it.each(Object.entries(FORBIDDEN))("%s rejects its forbidden import", (rule, probe) => {
    expect(brokenRules([probe])).toContain(rule);
  });
});

it("groups code by domain, not by technical kind", () => {
  const buckets = "components,features,hooks,utils,helpers,services,shared,common";
  const files = globSync(`{apps,libs}/**/{${buckets}}/*`, {
    cwd: root,
    exclude: ["**/node_modules", "**/.next", "**/dist", "**/out", "libs/ui"],
  });
  expect(files).toEqual([]);
});
