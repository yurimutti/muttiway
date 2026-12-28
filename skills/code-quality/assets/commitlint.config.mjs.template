import { readdirSync } from "node:fs";

function foldersOf(path) {
  return readdirSync(new URL(path, import.meta.url), { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

// Why: a hand-written list refuses the commit that touches a module added after it.
const workspaces = [
  ...foldersOf("./apps/"),
  ...foldersOf("./libs/").filter((name) => name !== "infra"),
  ...foldersOf("./libs/infra/"),
];

// Why: Dependabot writes "deps" and "deps-dev", and the rest belong to no workspace.
const crossCutting = ["agents", "docs", "ci", "deps", "deps-dev", "repo"];

export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    // Why: a change across five packages has no honest single scope, so none stays legal.
    "scope-enum": [2, "always", [...workspaces, ...crossCutting]],
    "subject-max-length": [2, "always", 72],
    "header-max-length": [2, "always", 88],
    "body-max-line-length": [2, "always", 76],
  },
};
