import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { deadLinks, root, textFiles } from "./project.ts";

const skills = fs.readdirSync(path.join(root, "skills"));

test("every skill declares its name and when to use it", () => {
  for (const skill of skills) {
    const text = fs.readFileSync(path.join(root, "skills", skill, "SKILL.md"), "utf8");
    const frontMatter = /^---\n([\s\S]*?)\n---\n/.exec(text)?.[1] ?? "";
    const description = /^description: (.+)$/m.exec(frontMatter)?.[1] ?? "";
    assert.match(frontMatter, new RegExp(`^name: ${skill}$`, "m"), skill);
    assert.match(description, /\bUse (when|before)\b/, `${skill}: say when to use it`);
    assert.ok(description.length <= 1024, `${skill}: description is too long`);
  }
});

test("a skill links only to files inside its own folder", () => {
  for (const skill of skills) {
    const folder = path.join(root, "skills", skill);
    assert.deepEqual(deadLinks(folder), [], skill);
    for (const { file, text } of textFiles(folder)) {
      assert.doesNotMatch(text, /\]\((\.\.\/){2,}/, `${skill}/${file} links outside the skill`);
    }
  }
});

test("the generator's version is the one the create-project skill pins", () => {
  const { version } = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const skill = fs.readFileSync(path.join(root, "skills/create-project/SKILL.md"), "utf8");
  assert.ok(skill.includes(`github:yurimutti/muttiway#v${version} `));
});

test("nothing names the project the conventions were extracted from", () => {
  const origin = new RegExp(["vela", "ch", "ess"].join("").replace("vela", "(vela)?"), "i");
  for (const folder of ["skills", "starters", "scripts"]) {
    for (const { file, text } of textFiles(path.join(root, folder))) {
      assert.doesNotMatch(text, origin, `${folder}/${file}`);
      assert.doesNotMatch(file, origin, `${folder}/${file}`);
    }
  }
  for (const file of ["README.md", "AGENTS.md", "EXCEPTIONS.md"]) {
    assert.doesNotMatch(fs.readFileSync(path.join(root, file), "utf8"), origin, file);
  }
});
