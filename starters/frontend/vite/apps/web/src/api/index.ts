import type { AppRouter } from "@acme/server";

import { createTRPCClient, httpLink, type inferRouterOutputs } from "../libs/trpc.ts";
import { CancelledError, NetworkError } from "./errors.ts";

export { TRPCClientError } from "../libs/trpc.ts";
export * from "./errors.ts";

export type RouterOutput = inferRouterOutputs<AppRouter>;

const apiBaseUrl = "/api";

const apiFetch: typeof fetch = async (input, init) => {
  try {
    return await fetch(input, init);
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new CancelledError("API request cancelled", { cause: error });
    }

    if (error instanceof TypeError) {
      throw new NetworkError("Network request failed", { cause: error });
    }

    throw error;
  }
};

export const api = createTRPCClient<AppRouter>({
  links: [
    httpLink({
      url: `${apiBaseUrl}/trpc`,
      // Why: tRPC types `signal` as possibly `undefined`, which `exactOptionalPropertyTypes` refuses for the `RequestInit` that `fetch` takes.
      fetch: (input, init) => apiFetch(input, { ...init, signal: init?.signal ?? null }),
    }),
  ],
});
