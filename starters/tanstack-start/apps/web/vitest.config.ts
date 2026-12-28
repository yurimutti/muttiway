import { getConfig } from "@lingui/conf";
import { lingui, linguiTransformerBabelPreset } from "@lingui/vite-plugin";
import babel from "@rolldown/plugin-babel";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// Why: every Vitest project loads in the root process, so the plugin gets the config path to keep the web and site catalogs independent of load order.
const linguiConfig = new URL("lingui.config.ts", import.meta.url).pathname;
const resolvedLinguiConfig = getConfig({ configPath: linguiConfig });

const linguiMacro = await babel({
  presets: [
    linguiTransformerBabelPreset(
      { linguiConfig: resolvedLinguiConfig },
      { configPath: linguiConfig },
    ),
  ],
});

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [lingui({ configPath: linguiConfig }), linguiMacro, react()],
  test: {
    name: "web",
    environment: "jsdom",
    globals: true,
    include: ["src/**/*.test.{ts,tsx}"],
    setupFiles: ["./vitest.setup.ts"],
    // Why: a screen test mounts a router, boots a query client and waits on a request, which outlasts the 5s default on a busy machine.
    testTimeout: 20_000,
  },
});
