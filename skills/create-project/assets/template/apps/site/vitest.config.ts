import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  test: { name: "site", environment: "jsdom", testTimeout: 20_000, include: ["src/**/*.test.{ts,tsx}"] },
});
