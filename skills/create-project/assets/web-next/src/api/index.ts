import type { AppRouter } from "@acme/server";
import { createTRPCClient, httpBatchLink } from "@trpc/client";

export const api = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({ url: `${process.env["API_URL"] ?? "http://127.0.0.1:3000"}/trpc` }),
  ],
});
