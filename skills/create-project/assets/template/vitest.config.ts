import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "backend",
          environment: "node",
          include: ["apps/api/**/*.test.ts", "libs/**/*.test.ts"],
        },
      },
      { test: { name: "repo", environment: "node", include: ["tests/**/*.test.ts"] } },
      "apps/*/vitest.config.ts",
    ],
  },
});
