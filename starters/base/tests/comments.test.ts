import { spawnSync } from "node:child_process";
import { globSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";

const root = path.resolve(import.meta.dirname, "..");

function problemsIn(code: string): number {
  const folder = mkdtempSync(path.join(tmpdir(), "comments-"));
  writeFileSync(path.join(folder, "x.ts"), code);
  const { stdout } = spawnSync(
    path.join(root, "node_modules/.bin/oxlint"),
    ["--config", path.join(root, ".oxlintrc.json"), "--format", "json", folder],
    { encoding: "utf8" },
  );
  rmSync(folder, { recursive: true });
  const report: { diagnostics: { code?: string }[] } = JSON.parse(stdout);
  return report.diagnostics.filter(({ code: rule }) => rule?.includes("only-why")).length;
}

describe("comments", () => {
  it.each([
    ["narration", "// Get the total\nexport const total = 1;"],
    ["a comment beside code", "export const total = 1; // Why: the total"],
    ["a doc block", "/** Returns the total. */\nexport const total = 1;"],
    ["a banner", "// ==========\nexport const total = 1;"],
    ["a reason on two lines", "// Why: a\n// Why: b\nexport const total = 1;"],
    [
      "turning this rule off",
      "// oxlint-disable-next-line comments/only-why -- x\nexport const total = 1;",
    ],
  ])("rejects %s", (_name, code) => {
    expect(problemsIn(code)).toBeGreaterThan(0);
  });

  it.each([
    ["one reason", "// Why: Stripe rejects less than 50 cents.\nexport const total = 1;"],
    ["a string that looks like one", 'export const url = "https://example.com";'],
    [
      "a tool directive",
      "// @ts-expect-error the library has no types\nexport const a: string = 1;",
    ],
  ])("accepts %s", (_name, code) => {
    expect(problemsIn(code)).toBe(0);
  });

  it("never turns lint off for a whole file or without a reason", () => {
    const directive = /(?:oxlint|eslint)-disable(?!-next-line \S.* -- \S)/;
    const files = globSync("{apps,libs}/**/*.{ts,tsx}", {
      cwd: root,
      exclude: [
        "**/node_modules",
        "**/.next",
        "**/dist",
        "**/out",
        "**/*.gen.ts",
        "**/locales/*/messages.ts",
        "libs/ui",
      ],
    });
    expect(
      files.filter((file) => directive.test(readFileSync(path.join(root, file), "utf8"))),
    ).toEqual([]);
  });
});
