import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";

const assets = path.resolve(import.meta.dirname, "../skills/code-quality/assets");
const asset = (name: string) => readFileSync(path.join(assets, name), "utf8");

type LintConfig = { plugins: string[]; rules: Record<string, unknown>; [key: string]: unknown };
const lintBase = () => JSON.parse(asset("oxlint/base.json.template")) as LintConfig;
const lintReact = () => JSON.parse(asset("oxlint/react.json.template")) as LintConfig;

function write(root: string, file: string, content: string) {
  const target = path.join(root, file);
  mkdirSync(path.dirname(target), { recursive: true });
  writeFileSync(target, content);
}

function project(prefix: string, files: Record<string, string>): string {
  const root = mkdtempSync(path.join(tmpdir(), prefix));
  for (const [file, content] of Object.entries(files)) write(root, file, content);
  return root;
}

function run(root: string, packages: string[], command: string[]) {
  return spawnSync("npx", ["--yes", ...packages.map((name) => `--package=${name}`), ...command], {
    cwd: root,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

// A stub, so the rules that read types see real ones and no network is needed.
const reactTypes = `
export type ReactNode = unknown;
export type RefObject<T> = { current: T };
export function useState<T>(initial: T): [T, (value: T) => void];
export function useRef<T>(initial: T): RefObject<T>;
export function useEffect(effect: () => void, deps?: readonly unknown[]): void;
export function useLayoutEffect(effect: () => void, deps?: readonly unknown[]): void;
declare const React: { useEffect: typeof useEffect };
export default React;
declare global {
  namespace JSX {
    interface Element {}
    interface IntrinsicElements {
      [name: string]: Record<string, unknown>;
    }
  }
}
`;

const compilerOptions = {
  ...(JSON.parse(asset("typescript/base.json.template")) as { compilerOptions: object }).compilerOptions,
  module: "esnext",
  moduleResolution: "bundler",
  target: "es2022",
  lib: ["es2022", "dom"],
  jsx: "preserve",
  noEmit: true,
  skipLibCheck: true,
};

const support = {
  "node_modules/react/package.json": JSON.stringify({ name: "react", types: "index.d.ts" }),
  "node_modules/react/index.d.ts": reactTypes,
  "tsconfig.json": JSON.stringify({ compilerOptions, include: ["src", "apps", "*.mjs"] }),
};

const justified = "// oxlint-disable-next-line no-restricted-imports -- the document title lives outside React\n";

// Each of these is code the conventions accept. The run must report nothing in them.
const accepted: Record<string, string> = {
  "src/ok/state.tsx": `import { useState } from "react";\nexport function Counter() {\n  const [count] = useState(0);\n  return <p>{count}</p>;\n}\n`,
  "src/ok/type-only.ts": `import type { ReactNode } from "react";\nexport type Slot = ReactNode;\n`,
  "src/ok/type-namespace.ts": `import type * as React from "react";\nexport type Slot = React.ReactNode;\n`,
  "src/ok/justified-effect.ts": `${justified}import { useEffect } from "react";\nexport function useTitle(title: string) {\n  useEffect(() => {\n    document.title = title;\n  }, [title]);\n}\n`,
  "src/ok/narrowed.ts": `export function read(input: unknown): string {\n  return typeof input === "string" ? input : "";\n}\n`,
  "src/ok/awaited.ts": `async function save(): Promise<void> {}\nexport async function run(): Promise<void> {\n  await save();\n}\n`,
  "src/ok/ends-in-never.ts": `function leave(): never {\n  throw new Error("left");\n}\nexport function act(ok: boolean): string {\n  if (ok) return "done";\n  leave();\n}\n`,
  "src/ok/ordered.test.ts": `import { test } from "node:test";\nasync function step(): Promise<void> {}\ntest("runs the steps in order", async () => {\n  for (const _ of [1, 2]) {\n    await step();\n  }\n});\n`,
  "plain.config.mjs": `import { readdirSync } from "node:fs";\nconst names = readdirSync(".").map((entry) => entry);\nexport default { names };\n`,
};

// Each of these breaks one rule. The run must report that rule in that file.
const refused: Record<string, [rule: string, content: string]> = {
  "src/bad/any.ts": ["typescript(no-explicit-any)", `export function pass(value: any): unknown {\n  return value;\n}\n`],
  "src/bad/ts-ignore.ts": ["typescript(ban-ts-comment)", `// @ts-ignore\nexport const count: number = 1;\n`],
  "src/bad/todo.ts": ["eslint(no-warning-comments)", `// TODO: finish this\nexport const pending = 1;\n`],
  "src/bad/unsafe-assignment.ts": ["typescript(no-unsafe-assignment)", `export function parse(text: string): string {\n  const value: string = JSON.parse(text);\n  return value;\n}\n`],
  "src/bad/floating.ts": ["typescript(no-floating-promises)", `async function save(): Promise<void> {}\nexport function run(): void {\n  save();\n}\n`],
  "src/bad/await-in-loop.ts": ["eslint(no-await-in-loop)", `async function step(): Promise<void> {}\nexport async function run(): Promise<void> {\n  for (const _ of [1, 2]) {\n    await step();\n  }\n}\n`],
  "src/bad/unused-directive.ts": ["Unused oxlint-disable directive", `// oxlint-disable-next-line no-debugger -- nothing here\nexport const quiet = 1;\n`],
  "src/bad/effect.tsx": ["eslint(no-restricted-imports)", `import { useEffect } from "react";\nexport function Title() {\n  useEffect(() => {\n    document.title = "x";\n  }, []);\n  return null;\n}\n`],
  "src/bad/layout-effect.tsx": ["eslint(no-restricted-imports)", `import { useLayoutEffect } from "react";\nexport function Title() {\n  useLayoutEffect(() => {\n    document.title = "x";\n  }, []);\n  return null;\n}\n`],
  "src/bad/aliased-effect.ts": ["eslint(no-restricted-imports)", `import { useEffect as run } from "react";\nexport function useTitle() {\n  run(() => {\n    document.title = "x";\n  }, []);\n}\n`],
  "src/bad/default-import.ts": ["eslint(no-restricted-imports)", `import React from "react";\nexport function useTitle() {\n  React.useEffect(() => {\n    document.title = "x";\n  }, []);\n}\n`],
  "src/bad/namespace-import.ts": ["eslint(no-restricted-imports)", `import * as React from "react";\nexport function useTitle() {\n  React.useEffect(() => {\n    document.title = "x";\n  }, []);\n}\n`],
  "src/bad/hidden-in-hook.ts": ["eslint(no-restricted-imports)", `import { useEffect } from "react";\nexport function useAnything(run: () => void) {\n  useEffect(run, [run]);\n}\n`],
  "src/bad/conditional-hook.tsx": ["(rules-of-hooks)", `import { useState } from "react";\nexport function Maybe({ on }: { on: boolean }) {\n  if (on) {\n    const [value] = useState(0);\n    return <p>{value}</p>;\n  }\n  return null;\n}\n`],
  "src/bad/missing-dependency.ts": ["(exhaustive-deps)", `${justified}import { useEffect } from "react";\nexport function useTitle(title: string) {\n  useEffect(() => {\n    document.title = title;\n  }, []);\n}\n`],
  "src/bad/state-in-effect.ts": ["(set-state-in-effect)", `${justified}import { useEffect, useState } from "react";\nexport function useCopy(value: number) {\n  const [copy, setCopy] = useState(value);\n  useEffect(() => {\n    setCopy(value);\n  }, [value]);\n  return copy;\n}\n`],
  "src/bad/ref-in-render.tsx": ["(refs)", `import { useRef } from "react";\nexport function Size() {\n  const size = useRef(0);\n  return <p>{size.current}</p>;\n}\n`],
};

function lint(root: string, target = "."): string[] {
  const result = run(root, ["oxlint@1.100.0", "oxlint-tsgolint@7.1.2000"], ["oxlint", "--format", "unix", target]);
  const lines = `${result.stdout}${result.stderr}`.split("\n");
  assert.ok(
    lines.some((line) => /^\d+ problems?$/.test(line)) || result.status === 0,
    `oxlint did not run: ${result.stderr || result.stdout}`,
  );
  return lines.filter((line) => /^[^\s:]+:\d+:\d+: /.test(line));
}

const single = () => {
  const base = lintBase();
  const react = lintReact();
  return JSON.stringify({ ...base, plugins: [...base.plugins, ...react.plugins], rules: { ...base.rules, ...react.rules } });
};

test("the lint assets, merged for a single app, accept what the conventions accept and refuse each broken rule", () => {
  const files = { ...support, ...accepted, ".oxlintrc.json": single() };
  for (const [file, [, content]] of Object.entries(refused)) Object.assign(files, { [file]: content });
  const found = lint(project("lint-single-", files));

  for (const file of Object.keys(accepted)) {
    assert.deepEqual(found.filter((line) => line.startsWith(`${file}:`)), [], file);
  }
  for (const [file, [rule]] of Object.entries(refused)) {
    assert.ok(found.some((line) => line.startsWith(`${file}:`) && line.includes(rule)), `${file} must report ${rule}\n${found.join("\n")}`);
  }
});

test("in a monorepo the base holds everywhere and the React extension only where an app extends it", () => {
  const effect = refused["src/bad/effect.tsx"]![1];
  const any = refused["src/bad/any.ts"]![1];
  const unused = refused["src/bad/unused-directive.ts"]![1];
  const root = project("lint-mono-", {
    ...support,
    ".oxlintrc.json": JSON.stringify(lintBase()),
    "apps/web/.oxlintrc.json": JSON.stringify({ ...lintReact(), extends: ["../../.oxlintrc.json"] }),
    "apps/web/src/effect.tsx": effect,
    "apps/web/src/any.ts": any,
    "apps/web/src/unused.ts": unused,
    "apps/server/src/effect.tsx": effect,
    "apps/server/src/any.ts": any,
  });
  const found = lint(root).map((line) => line.replace(/:\d+:\d+: .*\[\w+\/?/, " ").replace(/\]$/, ""));

  assert.ok(found.includes("apps/web/src/effect.tsx eslint(no-restricted-imports)"), found.join("\n"));
  assert.ok(!found.some((line) => line.startsWith("apps/server/src/effect.tsx") && line.includes("no-restricted-imports")), found.join("\n"));
  assert.ok(found.includes("apps/web/src/any.ts typescript(no-explicit-any)"), found.join("\n"));
  assert.ok(found.includes("apps/server/src/any.ts typescript(no-explicit-any)"), found.join("\n"));
  assert.ok(lint(root).some((line) => line.startsWith("apps/web/src/unused.ts") && line.includes("Unused oxlint-disable directive")));
});

test("an override that restricts other imports drops the effect guard, as the reference warns", () => {
  const config = JSON.parse(single()) as LintConfig;
  config["overrides"] = [
    ...(config["overrides"] as object[]),
    {
      files: ["src/pkg/**"],
      rules: { "eslint/no-restricted-imports": ["error", { paths: [{ name: "left-pad", message: "not here" }] }] },
    },
  ];
  const effect = refused["src/bad/effect.tsx"]![1];
  const root = project("lint-override-", {
    ...support,
    ".oxlintrc.json": JSON.stringify(config),
    "src/pkg/effect.tsx": effect,
    "src/app/effect.tsx": effect,
  });
  const found = lint(root).filter((line) => line.includes("no-restricted-imports"));

  assert.deepEqual(found.map((line) => line.split(":")[0]), ["src/app/effect.tsx"]);
});

test("the compiler asset turns on each strictness flag the reference names", () => {
  const cases: Record<string, [code: string, content: string]> = {
    "src/index-signature.ts": ["TS4111", `declare const env: Record<string, string | undefined>;\nexport const port = env.PORT;\n`],
    "src/unchecked-index.ts": ["TS2322", `export function first(list: string[]): string {\n  return list[0];\n}\n`],
    "src/exact-optional.ts": ["TS2375", `type Options = { name?: string };\nexport const options: Options = { name: undefined };\n`],
    "src/override.ts": ["TS4114", `class Base {\n  run(): void {}\n}\nexport class Child extends Base {\n  run(): void {}\n}\n`],
    "src/fallthrough.ts": ["TS7029", `export function grade(n: number): string {\n  let out = "";\n  switch (n) {\n    case 1:\n      out = "one";\n    case 2:\n      out = "two";\n      break;\n  }\n  return out;\n}\n`],
    "src/verbatim.ts": ["TS1484", `import { Shape } from "./shape.ts";\nexport const size = (shape: Shape): number => shape.size;\n`],
    "src/catch.ts": ["TS18046", `export function message(): string {\n  try {\n    return "";\n  } catch (error) {\n    return error.message;\n  }\n}\n`],
  };
  const files: Record<string, string> = {
    "tsconfig.base.json": asset("typescript/base.json.template"),
    "tsconfig.json": JSON.stringify({
      extends: "./tsconfig.base.json",
      compilerOptions: { module: "esnext", moduleResolution: "bundler", target: "es2022", noEmit: true, allowImportingTsExtensions: true },
      include: ["src"],
    }),
    "src/shape.ts": `export type Shape = { size: number };\n`,
    "src/accepted.ts": `import type { Shape } from "./shape.ts";\ndeclare const env: Record<string, string | undefined>;\nexport const port = env["PORT"] ?? "3000";\nexport const size = (shape: Shape): number => shape.size;\nexport function first(list: string[]): string {\n  return list[0] ?? "";\n}\n`,
  };
  for (const [file, [, content]] of Object.entries(cases)) files[file] = content;
  const result = run(project("types-", files), ["typescript@6.0.3"], ["tsc", "--noEmit", "-p", "."]);
  const errors = result.stdout.split("\n").filter((line) => line.includes("error TS"));

  assert.deepEqual(errors.filter((line) => line.startsWith("src/accepted.ts") || line.startsWith("src/shape.ts")), []);
  for (const [file, [code]] of Object.entries(cases)) {
    assert.ok(errors.some((line) => line.startsWith(file) && line.includes(code)), `${file} must report ${code}\n${errors.join("\n")}`);
  }
});

const allowedApp: Record<string, string> = {
  "src/app/page.tsx": `export { NotesScreen as default } from "../notes/index.ts";\n`,
  "src/notes/index.ts": `export { NotesScreen } from "./list-notes/notes-screen.tsx";\n`,
  "src/notes/list-notes/notes-screen.tsx": `import { listNotesDeps } from "../../composition/notes.ts";\nimport { TagList } from "../../tags/index.ts";\nimport { Button } from "../../ui/button.tsx";\nimport { listNotes } from "./list-notes.ts";\nexport const NotesScreen = [listNotesDeps, TagList, Button, listNotes];\n`,
  "src/notes/list-notes/list-notes.ts": `import type { NoteRow } from "../../infra/db/notes.ts";\nexport type ListNotesDeps = { readNotes(): NoteRow[] };\nexport function listNotes(deps: ListNotesDeps) { return deps.readNotes(); }\n`,
  "src/notes/list-notes/list-notes.test.ts": `import { readNotes } from "../../infra/db/notes.ts";\nexport const probe = readNotes;\n`,
  "src/tags/index.ts": `export const TagList = 1;\n`,
  "src/composition/notes.ts": `import { readNotes } from "../infra/db/notes.ts";\nimport { parse } from "../libs/schema.ts";\nexport const listNotesDeps = { readNotes, parse };\n`,
  "src/infra/db/notes.ts": `export type NoteRow = { id: string };\nexport function readNotes(): NoteRow[] { return []; }\n`,
  "src/libs/schema.ts": `export const parse = (value: unknown) => value;\n`,
  "src/ui/button.tsx": `export const Button = 1;\n`,
  "src/test/server.ts": `import { TagList } from "../tags/index.ts";\nexport const server = [TagList];\n`,
};

const forbiddenApp: Record<string, [rule: string, content: string]> = {
  "src/app/reaches-inside.tsx": ["routing-uses-domain-entries", `import { listNotes } from "../notes/list-notes/list-notes.ts";\nexport const probe = listNotes;\n`],
  "src/app/reaches-composition.tsx": ["routing-uses-domain-entries", `import { listNotesDeps } from "../composition/notes.ts";\nexport const probe = listNotesDeps;\n`],
  "src/app/reaches-infra.tsx": ["routing-uses-domain-entries", `import { readNotes } from "../infra/db/notes.ts";\nexport const probe = readNotes;\n`],
  "src/tags/reaches-inside.ts": ["domain-through-its-entry", `import { listNotes } from "../notes/list-notes/list-notes.ts";\nexport const probe = listNotes;\n`],
  "src/tags/reaches-route.ts": ["domain-knows-no-route", `import Page from "../app/page.tsx";\nexport const probe = Page;\n`],
  "src/composition/reaches-domain.ts": ["composition-wires-infra-only", `import { NotesScreen } from "../notes/index.ts";\nexport const probe = NotesScreen;\n`],
  "src/tags/runs-a-query.ts": ["domain-receives-infra", `import { readNotes } from "../infra/db/notes.ts";\nexport const probe = readNotes;\n`],
  "src/ui/knows-a-domain.tsx": ["technical-code-knows-no-domain", `import { TagList } from "../tags/index.ts";\nexport const probe = TagList;\n`],
  "src/infra/db/knows-a-domain.ts": ["technical-code-knows-no-domain", `import { TagList } from "../../tags/index.ts";\nexport const probe = TagList;\n`],
};

function boundaries(files: Record<string, string>): string[] {
  const root = project("single-app-", {
    ...files,
    ".dependency-cruiser.cjs": asset("dependency-cruiser.single-app.cjs.template"),
    "tsconfig.json": JSON.stringify({
      compilerOptions: { module: "esnext", moduleResolution: "bundler", allowImportingTsExtensions: true, jsx: "preserve", noEmit: true },
    }),
  });
  const result = run(root, ["dependency-cruiser@18.9.1", "typescript@6.0.3"], ["depcruise", "src", "--config", ".dependency-cruiser.cjs", "--output-type", "json"]);
  assert.ok(result.stdout.startsWith("{"), `dependency-cruiser did not run: ${result.stderr || result.stdout}`);
  const report = JSON.parse(result.stdout) as { summary: { violations: { from: string; rule: { name: string } }[] } };
  return report.summary.violations.map(({ from, rule }) => `${rule.name}: ${from}`).toSorted();
}

test("the single-app import rules accept the conventions and report each forbidden import under its own rule", () => {
  assert.deepEqual(boundaries(allowedApp), []);

  const files = { ...allowedApp };
  for (const [file, [, content]] of Object.entries(forbiddenApp)) files[file] = content;
  const expected = Object.entries(forbiddenApp).map(([file, [rule]]) => `${rule}: ${file}`).toSorted();
  assert.deepEqual(boundaries(files), expected);
});

test("every asset a project copies is already formatted, so the copy passes the format check untouched", () => {
  const copies: Record<string, string> = {
    ".oxfmtrc.json": "oxfmtrc.json.template",
    ".oxlintrc.json": "oxlint/base.json.template",
    "react.json": "oxlint/react.json.template",
    "tsconfig.base.json": "typescript/base.json.template",
    ".dependency-cruiser.cjs": "dependency-cruiser.single-app.cjs.template",
    "commitlint.config.mjs": "commitlint.config.mjs.template",
    "vitest.config.mts": "vitest.config.mts.template",
    "playwright.config.ts": "playwright.config.ts.template",
    "vitest.setup.ts": "msw/vitest.setup.ts.template",
    "src/test/server.ts": "msw/server.ts.template",
  };
  const files: Record<string, string> = {};
  for (const [file, name] of Object.entries(copies)) files[file] = asset(name).replace("./node_modules/oxfmt/configuration_schema.json", "https://example.test/schema.json");
  const result = run(project("format-", files), ["oxfmt@0.85.0"], ["oxfmt", "--check"]);

  assert.equal(result.status, 0, result.stdout + result.stderr);
});
