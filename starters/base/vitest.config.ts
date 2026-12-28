import { defineConfig } from "vitest/config";

import { aliases, backendTest } from "./vitest.shared.ts";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          ...backendTest,
          name: "root",
          include: ["tests/**/*.test.ts"],
        },
        resolve: { alias: aliases },
      },
      {
        test: {
          ...backendTest,
          name: "e2e",
          // Why: the folders inside e2e/ are Playwright, which a nested glob would pull in.
          include: ["e2e/*.spec.ts"],
        },
        resolve: { alias: aliases },
      },
      "apps/*/vitest.config.ts",
      "libs/*/vitest.config.ts",
      "libs/infra/*/vitest.config.ts",
      "packages/*/vitest.config.ts",
    ],
  },
});
