import { lingui } from "@lingui/vite-plugin";
import babel from "@rolldown/plugin-babel";
import tailwindcss from "@tailwindcss/vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const linguiMacro = await babel({ plugins: ["@lingui/babel-plugin-lingui-macro"] });

const API_TARGET = process.env["VITE_API_TARGET"] ?? "http://localhost:3000";

export default defineConfig({
  resolve: { tsconfigPaths: true },
  plugins: [
    lingui(),
    tailwindcss(),
    // Why: turning SSR on later is this flag, not a rewrite.
    tanstackStart({ spa: { enabled: true } }),
    linguiMacro,
    viteReact(),
  ],
  server: {
    // Why: Vite binds to localhost only by default, which Dev Container port forwarding cannot reach.
    host: true,
    // Why: the browser only talks to this origin, so /api is rewritten onto the API in dev.
    proxy: {
      "/api": {
        target: API_TARGET,
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ""),
      },
    },
  },
});
