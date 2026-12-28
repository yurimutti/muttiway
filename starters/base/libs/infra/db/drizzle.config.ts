import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./schema.ts",
  out: "./migrations",
  dialect: "postgresql",
  dbCredentials: {
    // Why: knip parses this file without a database and must not throw for lacking one.
    url: process.env["DATABASE_URL"] ?? "",
  },
});
