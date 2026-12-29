import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";

const root = path.resolve(import.meta.dirname, "..");
const skills = fs.readdirSync(path.join(root, "skills")).filter((name) => !name.startsWith("."));

function filesOf(folder: string): string[] {
  return fs
    .readdirSync(folder, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name !== ".DS_Store")
    .map((entry) => path.relative(folder, path.join(entry.parentPath, entry.name)));
}

function read(...parts: string[]): string {
  return fs.readFileSync(path.join(root, ...parts), "utf8");
}

test("every skill follows the Agent Skills front matter and says when to use it", () => {
  for (const skill of skills) {
    const text = read("skills", skill, "SKILL.md");
    const frontMatter = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";
    const keys = [...frontMatter.matchAll(/^([a-z-]+):/gm)].map(([, key]) => key);
    const description = /^description: (.+)$/m.exec(frontMatter)?.[1] ?? "";

    assert.match(skill, /^[a-z0-9]+(-[a-z0-9]+)*$/, skill);
    assert.ok(skill.length <= 64, `${skill}: name is too long`);
    assert.deepEqual(keys, ["name", "description"], `${skill}: only standard keys`);
    assert.match(frontMatter, new RegExp(`^name: ${skill}$`, "m"), skill);
    assert.match(description, /\bUse (when|before|for)\b/, `${skill}: say when to use it`);
    assert.ok(description.length <= 1024, `${skill}: description is too long`);
    assert.doesNotMatch(frontMatter, /^[a-z]+: .*(: | #)/m, `${skill}: a front matter value with ": " or " #" is not valid YAML`);
    assert.ok(text.split("\n").length <= 500, `${skill}: move detail to references/`);
  }
});

test("a skill links only to files inside its own folder, and every file it ships is reachable", () => {
  for (const skill of skills) {
    const folder = path.join(root, "skills", skill);
    const files = filesOf(folder);
    const markdown = files.filter((file) => file.endsWith(".md"));

    for (const file of markdown) {
      const prose = read("skills", skill, file).replaceAll(/```[\s\S]*?```/g, "");
      for (const [, target] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
        if (!target || /^([a-z]+:|#)/.test(target)) continue;
        const resolved = path.resolve(folder, path.dirname(file), target.split("#")[0] ?? "");
        assert.ok(resolved.startsWith(folder + path.sep), `${skill}/${file} leaves the skill: ${target}`);
        assert.ok(fs.existsSync(resolved), `${skill}/${file} -> ${target}`);
      }
    }

    const skillText = read("skills", skill, "SKILL.md");
    for (const file of files.filter((file) => file !== "SKILL.md")) {
      assert.ok(skillText.includes(file), `${skill}: SKILL.md never mentions ${file}`);
    }
  }
});

test("a skill names another skill only if it exists", () => {
  for (const skill of skills) {
    for (const file of filesOf(path.join(root, "skills", skill)).filter((name) => name.endsWith(".md"))) {
      for (const [, named] of read("skills", skill, file).matchAll(/\*\*([a-z0-9-]+)\*\* skill/g)) {
        assert.ok(skills.includes(named ?? ""), `${skill}/${file} names a missing skill: ${named}`);
      }
    }
  }
});

test("no skill depends on this repository, a generator or a starter", () => {
  const dependency = /muttiway|\bstarters?\b|dist\/create/i;
  for (const skill of skills) {
    for (const file of filesOf(path.join(root, "skills", skill))) {
      assert.doesNotMatch(read("skills", skill, file).replace(/^name: .*$/m, ""), dependency, `${skill}/${file}`);
    }
  }
});

test("a workflow names no technology, so it never chooses a stack", () => {
  const workflows = ["muttiway", "create-project", "add-feature", "code-review"];
  const technology =
    /\b(typescript|javascript|python|node|react|next(\.js)?|vite|vitest|tanstack|fastify|trpc|zod|drizzle|postgres|inversify(js)?|pnpm|npm|turborepo|lingui|tailwind|shadcn|playwright|oxlint|docker|github)\b/i;
  for (const skill of workflows) {
    assert.ok(skills.includes(skill), `${skill} is missing`);
    assert.doesNotMatch(read("skills", skill, "SKILL.md"), technology, skill);
  }
});

test("a skill ships only markdown and templates, so it never disturbs the project it is installed in", () => {
  for (const skill of skills) {
    for (const file of filesOf(path.join(root, "skills", skill))) {
      assert.match(file, /\.(md|template)$/, `${skill}/${file}`);
    }
  }
});

test("nothing names the project the conventions were extracted from", () => {
  const origin = new RegExp(["vela", "ch", "ess"].join("").replace("vela", "(vela)?"), "i");
  for (const skill of skills) {
    for (const file of filesOf(path.join(root, "skills", skill))) {
      assert.doesNotMatch(read("skills", skill, file), origin, `${skill}/${file}`);
    }
  }
  for (const file of ["README.md", "AGENTS.md"]) assert.doesNotMatch(read(file), origin, file);
});

test("the manifests agree and the README lists every skill", () => {
  const plugin = JSON.parse(read("plugin.json"));
  const marketplace = JSON.parse(read(".claude-plugin/marketplace.json"));
  assert.match(plugin.version, /^\d+\.\d+\.\d+$/);
  assert.equal(marketplace.plugins[0].name, plugin.name);
  assert.equal(marketplace.plugins[0].description, plugin.description);
  for (const file of ["README.md", "AGENTS.md"]) {
    for (const skill of skills) assert.ok(read(file).includes(`\`${skill}\``) || read(file).includes(`[${skill}]`), `${file}: ${skill}`);
  }
});
