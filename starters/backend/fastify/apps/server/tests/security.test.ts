// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createApiHarness, ORIGIN, type ApiHarness } from "./harness.ts";

let harness: ApiHarness;

beforeAll(async () => {
  harness = await createApiHarness();
});

afterAll(async () => {
  await harness.close();
});

describe("the request edge", () => {
  it("answers an unknown path as JSON", async () => {
    const response = await harness.request("/nowhere");

    expect(response.status).toBe(404);
    expect(await response.json()).toEqual({ error: "not found" });
  });
});

describe("response headers", () => {
  it("sets the security headers on every response", async () => {
    const response = await harness.request("/health/live");

    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("SAMEORIGIN");
    expect(response.headers.get("strict-transport-security")).toContain("max-age=");
  });
});

describe("CORS", () => {
  it("lets a trusted origin read the response, with credentials", async () => {
    const response = await harness.request("/health/live", {
      headers: { origin: ORIGIN },
    });

    expect(response.headers.get("access-control-allow-origin")).toBe(ORIGIN);
    expect(response.headers.get("access-control-allow-credentials")).toBe("true");
  });

  it("gives any other origin no permission", async () => {
    const response = await harness.request("/health/live", {
      headers: { origin: "https://evil.example" },
    });

    expect(response.headers.get("access-control-allow-origin")).toBeNull();
  });
});
