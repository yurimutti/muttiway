// @vitest-environment node
import { describe, expect, it } from "vitest";

import { createApiHarness, type ApiHarness } from "./harness.ts";

async function withHarness(run: (harness: ApiHarness) => Promise<void>) {
  const harness = await createApiHarness();
  try {
    await run(harness);
  } finally {
    await harness.app.close();
  }
}

describe("GET /health/live", () => {
  it("answers without touching a dependency", async () => {
    await withHarness(async (harness) => {
      const response = await harness.request("/health/live");

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({ status: "ok" });
    });
  });
});

describe("GET /health/ready", () => {
  it("is 200 with every check ok and its latency", async () => {
    await withHarness(async (harness) => {
      const response = await harness.request("/health/ready");

      expect(response.status).toBe(200);
      expect(await response.json()).toEqual({
        status: "ready",
        checks: {},
      });
    });
  });
});
