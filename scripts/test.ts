#!/usr/bin/env node
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const execute = promisify(execFile);
const skills = path.resolve(import.meta.dirname, "../skills");
const create = path.join(skills, "create-project/scripts/create.ts");
const folder = fs.mkdtempSync(path.join(os.tmpdir(), "muttiway-"));

function verifySkill(name: string) {
  const root = path.join(skills, name);
  const text = fs.readFileSync(path.join(root, "SKILL.md"), "utf8");
  if (!text.startsWith(`---\nname: ${name}\ndescription: `)) {
    throw new Error(
      `${name}: SKILL.md must start with its folder's name and a description`,
    );
  }
  for (const [, link = ""] of text.matchAll(/\]\((?!https?:)([^)#]+)/g)) {
    const file = path.resolve(root, link);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
      throw new Error(`${name}: ${link} is not a file in this skill`);
    }
  }
  for (const [, other = ""] of text.matchAll(/`([a-z-]+)`(?: or `[a-z-]+`)? skill/g)) {
    if (!fs.existsSync(path.join(skills, other))) {
      throw new Error(`${name}: there is no ${other} skill`);
    }
  }
}

async function verify(web: string) {
  const target = path.join(folder, `sample-${web}`);
  const run = (command: string, ...args: string[]) =>
    execute(command, args, { cwd: target, maxBuffer: 2 ** 26 }).catch((error) => {
      throw new Error(
        `${web}: ${command} ${args.join(" ")}\n${error.stdout}${error.stderr}`,
      );
    });

  await execute("node", [create, target, "--web", web, "--open-source"], {
    maxBuffer: 2 ** 26,
  });
  await run("pnpm", "check");
  await run("pnpm", "build");

  const leftovers = await execute("git", ["grep", "--untracked", "-nIi", "acme"], {
    cwd: target,
  })
    .then(({ stdout }) => stdout)
    .catch(() => "");
  if (leftovers)
    throw new Error(`${web}: the template's name is still used\n${leftovers}`);
  console.log(`ok ${web}`);
}

for (const name of fs.readdirSync(skills)) verifySkill(name);
console.log("ok skills");

try {
  await Promise.all([verify("both"), verify("none")]);
  await Promise.all([verify("vite"), verify("next")]);
  fs.rmSync(folder, { recursive: true });
} catch (error) {
  console.error(error, `\n\nThe projects are in ${folder}`);
  process.exitCode = 1;
}
