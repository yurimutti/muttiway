import type { FastifyInstance } from "fastify";
import { z } from "zod";

const readinessSchema = z.object({
  status: z.enum(["ready", "not_ready"]),
  checks: z.object({}),
});

type Readiness = z.infer<typeof readinessSchema>;

export interface HealthDeps {
  ready: () => Promise<Readiness>;
}

export function healthRoutes(deps: HealthDeps) {
  return async (app: FastifyInstance) => {
    app.get("/live", async () => ({ status: "ok" }));

    app.get("/ready", async (_request, reply) => {
      const readiness = await deps.ready();
      if (readiness.status === "ready") return reply.code(200).send(readiness);
      return reply.code(503).send(readiness);
    });
  };
}
