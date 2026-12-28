// @vitest-environment node
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { SHORT_TASK } from "@acme/fixtures";

import { createApiHarness, ORIGIN, type ApiHarness } from "./harness.ts";

let harness: ApiHarness;

beforeAll(async () => {
  harness = await createApiHarness();
});

afterAll(async () => {
  await harness.close();
});

const create = (body: string) =>
  harness.request("/trpc/tasks.create", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
  });

describe("the request edge", () => {
  it("refuses a body past the ceiling before parsing it", async () => {
    const oversized = "x".repeat(300 * 1024);
    const response = await create(JSON.stringify({ title: oversized }));

    expect(response.status).toBe(413);
    expect(await response.json()).toEqual({ error: "payload too large" });
  });

  it("accepts a normal body on the same route", async () => {
    const response = await create(JSON.stringify(SHORT_TASK));

    expect(response.status).toBe(200);
  });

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

  it("answers the preflight for a JSON request", async () => {
    const response = await harness.request("/trpc/tasks.create", {
      method: "OPTIONS",
      headers: {
        origin: ORIGIN,
        "access-control-request-method": "POST",
        "access-control-request-headers": "content-type",
      },
    });

    expect(response.status).toBe(204);
    expect(response.headers.get("access-control-allow-headers")).toBe("Content-Type");
    expect(response.headers.get("access-control-max-age")).toBe("600");
  });
});
