import { defineConfig } from "vitest/config";

import { backendTest } from "./vitest.shared.ts";

export default defineConfig({
  test: {
    projects: [
      { test: { ...backendTest, name: "root", include: ["tests/**/*.test.ts"] } },
      "apps/*/vitest.config.ts",
      "libs/*/vitest.config.ts",
      "libs/infra/*/vitest.config.ts",
    ],
  },
});
