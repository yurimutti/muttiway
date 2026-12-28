import { defineConfig } from "vitest/config";

import { backendTest } from "../../vitest.shared.ts";

export default defineConfig({
  test: { ...backendTest, name: "server", include: ["tests/**/*.test.ts"] },
});
