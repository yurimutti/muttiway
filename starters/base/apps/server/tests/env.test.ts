// @vitest-environment node
import { describe, expect, it } from "vitest";

import { resolveApiEnv } from "../src/env.ts";

const CANARY = "leak-canary-0123456789";

const VALID = {
  DATABASE_URL: `postgres://acme:${CANARY}@localhost:5434/acme`,
};

function errorOf(fn: () => unknown): Error {
  try {
    fn();
  } catch (error) {
    if (error instanceof Error) return error;
  }
  throw new Error("expected a throw");
}

describe("resolveApiEnv", () => {
  it("resolves every integration from one environment", () => {
    const env = resolveApiEnv({
      ...VALID,
      PORT: "8080",
      ACME_BASE_URL: "https://app.example.com",
      ACME_TRUSTED_ORIGINS: "https://admin.example.com/, https://www.example.com",
    });

    expect(env.databaseUrl).toBe(VALID.DATABASE_URL);
    expect(env.port).toBe(8080);
    expect(env.baseUrl).toBe("https://app.example.com");
    expect(env.trustedOrigins).toEqual([
      "https://app.example.com",
      "https://admin.example.com",
      "https://www.example.com",
    ]);
  });

  it("defaults PORT to 3000 and trusts the local web app", () => {
    const env = resolveApiEnv(VALID);

    expect(env.port).toBe(3000);
    expect(env.trustedOrigins).toEqual(["http://localhost:5173"]);
  });

  it("requires the public URL in production", () => {
    expect(() => resolveApiEnv({ ...VALID, NODE_ENV: "production" })).toThrow(
      /ACME_BASE_URL is required in production/,
    );
  });

  it("names a missing DATABASE_URL", () => {
    expect(errorOf(() => resolveApiEnv({})).message).toContain(
      "DATABASE_URL is required",
    );
  });

  it("never echoes a refused value", () => {
    const error = errorOf(() =>
      resolveApiEnv({ DATABASE_URL: `mysql://root:${CANARY}@localhost/acme` }),
    );

    expect(error.message).toContain("DATABASE_URL must be a postgres://");
    expect(error.message).not.toContain(CANARY);
  });

  it.each(["0", "65536", "abc", "30.5"])("refuses PORT=%s", (port) => {
    expect(() => resolveApiEnv({ ...VALID, PORT: port })).toThrow(/PORT/);
  });
});
