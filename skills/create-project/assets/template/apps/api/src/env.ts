import { z } from "zod";

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  HOST: z.string().default("127.0.0.1"),
  PORT: z.coerce.number().int().min(1).max(65_535).default(4000),
});

export type Env = z.infer<typeof envSchema>;

export function resolveEnv(source: Record<string, string | undefined>): Env {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  // Why: a value such as DATABASE_URL can contain a password.
  const names = result.error.issues.map((issue) => issue.path.join("."));
  throw new Error(`Invalid environment: ${names.join(", ")}`);
}
