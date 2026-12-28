import { z } from "zod";

const commaList = z
  .string()
  .optional()
  .transform(
    (value) =>
      value
        ?.split(",")
        .map((entry) => entry.trim())
        .filter(Boolean) ?? [],
  );

// Why: DATABASE_URL carries a password, so no message echoes the value it refuses.
const apiEnvSchema = z.object({
  DATABASE_URL: z.url({
    protocol: /^postgres(ql)?$/,
    error: (issue) =>
      issue.input === undefined
        ? "DATABASE_URL is required"
        : "DATABASE_URL must be a postgres:// or postgresql:// URL",
  }),
  PORT: z.coerce
    .number({ error: "PORT must be an integer between 1 and 65535" })
    .int()
    .min(1)
    .max(65535)
    .default(3000),
  ACME_BASE_URL: z
    .url({
      protocol: /^https?$/,
      error: "ACME_BASE_URL must be an http:// or https:// URL",
    })
    .optional(),
  ACME_TRUSTED_ORIGINS: commaList.pipe(
    z.array(z.url({ error: "ACME_TRUSTED_ORIGINS contains an invalid origin" })),
  ),
});

export function resolveApiEnv(env: Record<string, string | undefined>) {
  const parsed = apiEnvSchema.parse(env);

  if (env["NODE_ENV"] === "production" && !parsed.ACME_BASE_URL) {
    throw new Error(
      "ACME_BASE_URL is required in production — the public URL the app is " +
        "served on (e.g. https://app.example.com)",
    );
  }

  const baseUrl = parsed.ACME_BASE_URL ?? "http://localhost:5173";

  return {
    databaseUrl: parsed.DATABASE_URL,
    port: parsed.PORT,
    baseUrl,
    trustedOrigins: [
      new URL(baseUrl).origin,
      ...parsed.ACME_TRUSTED_ORIGINS.map((entry) => new URL(entry).origin),
    ],
  };
}
