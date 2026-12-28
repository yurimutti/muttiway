import { defineConfig } from "vitest/config";

import { aliases } from "../../vitest.shared.ts";

// Why: these components take plain strings and never touch `msg`, so unlike `apps/web` there is no Lingui transform.
export default defineConfig({
  test: {
    name: "ui",
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
  },
  resolve: { alias: aliases },
});
