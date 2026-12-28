// @vitest-environment node
import { describe, expect, it } from "vitest";

import { resolveApiEnv } from "../src/env.ts";

describe("resolveApiEnv", () => {
  it("resolves every integration from one environment", () => {
    const env = resolveApiEnv({
      PORT: "8080",
      ACME_BASE_URL: "https://app.example.com",
      ACME_TRUSTED_ORIGINS: "https://admin.example.com/, https://www.example.com",
    });

    expect(env.port).toBe(8080);
    expect(env.baseUrl).toBe("https://app.example.com");
    expect(env.trustedOrigins).toEqual([
      "https://app.example.com",
      "https://admin.example.com",
      "https://www.example.com",
    ]);
  });

  it("defaults PORT to 3000 and trusts the local web app", () => {
    const env = resolveApiEnv({});

    expect(env.port).toBe(3000);
    expect(env.trustedOrigins).toEqual(["http://localhost:5173"]);
  });

  it("requires the public URL in production", () => {
    expect(() => resolveApiEnv({ NODE_ENV: "production" })).toThrow(
      /ACME_BASE_URL is required in production/,
    );
  });

  it.each(["0", "65536", "abc", "30.5"])("refuses PORT=%s", (port) => {
    expect(() => resolveApiEnv({ PORT: port })).toThrow(/PORT/);
  });
});
