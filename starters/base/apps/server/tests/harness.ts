import { createTRPCClient, httpBatchLink } from "@trpc/client";

import { createTestDb, type TestDb } from "@acme/test-utils";

import { buildReadinessChecks } from "../src/composition/health.ts";
import { createApp } from "../src/server.ts";
import type { ApiDeps } from "../src/deps.ts";
import type { AppRouter } from "../src/server.ts";

export interface ApiHarness extends TestDb {
  app: ReturnType<typeof createApp>;
  deps: ApiDeps;
  request: (input: string, init?: RequestInit) => Promise<Response>;
  api: ReturnType<typeof createTRPCClient<AppRouter>>;
}

export const ORIGIN = "http://localhost";

export function requestOf(app: ReturnType<typeof createApp>) {
  return async (input: string, init: RequestInit = {}): Promise<Response> => {
    const headers = new Headers(init.headers);
    // Why: browsers send `Origin` on a cross-origin request and `app.inject` does not.
    if (!headers.has("origin")) headers.set("origin", ORIGIN);
    const response = await app.inject({
      // oxlint-disable-next-line typescript/consistent-type-assertions -- fetch types the method as string, inject as a union of the same names
      method: (init.method ?? "GET") as "GET",
      url: new URL(input, ORIGIN).pathname + new URL(input, ORIGIN).search,
      headers: Object.fromEntries(headers),
      ...(typeof init.body === "string" ? { payload: init.body } : {}),
    });
    return new Response(response.statusCode === 204 ? null : response.payload, {
      status: response.statusCode,
      headers: Object.entries(response.headers).flatMap(([name, value]) =>
        value === undefined ? [] : [[name, String(value)] satisfies [string, string]],
      ),
    });
  };
}

export async function createApiHarness(): Promise<ApiHarness> {
  const testDb = await createTestDb();

  const deps: ApiDeps = {
    db: testDb.db,
    trustedOrigins: [ORIGIN],
    readinessChecks: buildReadinessChecks(testDb.db),
  };

  const app = createApp(deps);
  const request = requestOf(app);

  return {
    ...testDb,
    app,
    deps,
    request,
    api: createTRPCClient<AppRouter>({
      links: [
        httpBatchLink({
          url: `${ORIGIN}/trpc`,
          fetch: (input, init) =>
            request(String(input), {
              ...(init?.method ? { method: init.method } : {}),
              ...(init?.headers ? { headers: new Headers(init.headers) } : {}),
              ...(typeof init?.body === "string" ? { body: init.body } : {}),
            }),
        }),
      ],
    }),
    close: async () => {
      await app.close();
      await testDb.close();
    },
  };
}
