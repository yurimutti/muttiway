import { createTestDb } from "@acme/infra-db/testing";
import { createTRPCClient, httpBatchLink } from "@trpc/client";
import { afterEach, describe, expect, it } from "vitest";

import { buildUseCases, type UseCases } from "../src/composition/index.ts";
import type { AppRouter } from "../src/router.ts";
import { buildServer } from "../src/server.ts";

const closers: (() => Promise<void>)[] = [];
afterEach(async () => {
  await Promise.all(closers.splice(0).map((close) => close()));
});

async function startApi(overrides: Partial<UseCases> = {}) {
  const app = buildServer({ ...buildUseCases(await createTestDb()), ...overrides });
  const address = await app.listen({ port: 0, host: "127.0.0.1" });
  closers.push(() => app.close());
  const api = createTRPCClient<AppRouter>({
    links: [httpBatchLink({ url: `${address}/trpc` })],
  });
  return { app, api };
}

describe("orders", () => {
  it("lists an order after it is placed", async () => {
    const { api } = await startApi();
    const { orderId } = await api.orders.place.mutate({
      customerEmail: "ana@example.com",
      totalCents: 2500,
    });

    expect(await api.orders.list.query()).toEqual([
      expect.objectContaining({
        id: orderId,
        customerEmail: "ana@example.com",
        totalCents: 2500,
      }),
    ]);
  });

  it("does not save an order above the limit", async () => {
    const { api } = await startApi();

    await expect(
      api.orders.place.mutate({ customerEmail: "ana@example.com", totalCents: 100_001 }),
    ).rejects.toMatchObject({ data: { code: "UNPROCESSABLE_CONTENT" } });
    expect(await api.orders.list.query()).toEqual([]);
  });

  it("rejects invalid input", async () => {
    const { api } = await startApi();

    await expect(
      api.orders.place.mutate({ customerEmail: "not-an-email", totalCents: 2500 }),
    ).rejects.toMatchObject({ data: { code: "BAD_REQUEST" } });
  });

  it("hides the text of an unexpected error", async () => {
    const { api } = await startApi({
      listOrders: () => {
        throw new Error("password=hunter2");
      },
    });

    const failure = await api.orders.list.query().catch((error: unknown) => error);
    expect(failure).toMatchObject({ message: "internal error" });
    expect(JSON.stringify(failure)).not.toContain("hunter2");
  });
});

describe("health", () => {
  it("is ready only while the database answers", async () => {
    const healthy = await startApi();
    expect((await healthy.app.inject("/health/ready")).statusCode).toBe(200);

    const broken = await startApi({
      checkReady: () => Promise.reject(new Error("down")),
    });
    expect((await broken.app.inject("/health/ready")).statusCode).toBe(503);
    expect((await broken.app.inject("/health/live")).statusCode).toBe(200);
  });
});
