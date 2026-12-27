import { globSync } from "node:fs";
import path from "node:path";

const workspaces = globSync(["apps/*", "libs/ui", "libs/{modules,infra}/*"], { cwd: import.meta.dirname }).map(
  (folder) => path.basename(folder),
);

export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "scope-enum": [
      2,
      "always",
      [...workspaces, "docs", "ci", "deps", "deps-dev", "repo"],
    ],
    "header-max-length": [2, "always", 88],
  },
};
