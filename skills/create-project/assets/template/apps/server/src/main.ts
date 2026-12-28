import { connectUseCases } from "./composition/index.ts";
import { resolveEnv } from "./env.ts";
import { buildServer } from "./server.ts";

const env = resolveEnv(process.env);
const { useCases, close } = connectUseCases(env.DATABASE_URL);
const app = buildServer(useCases, { logger: true });

await app.listen({ host: env.HOST, port: env.PORT });

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, async () => {
    await app.close();
    await close();
  });
}
