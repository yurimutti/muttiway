import { defineConfig } from "vitest/config";

import { backendTest } from "../../../vitest.shared.ts";

export default defineConfig({
  test: { ...backendTest, name: "db", include: ["tests/**/*.test.ts"] },
});
