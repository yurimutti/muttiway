import type { HealthDeps } from "../routes/health.ts";

export function buildHealthDeps(): HealthDeps {
  return {
    async ready() {
      return { status: "ready", checks: {} };
    },
  };
}
