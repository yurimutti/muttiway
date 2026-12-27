import type { AppRouter } from "@acme/api";
import { createTRPCClient, httpBatchLink } from "@trpc/client";

export const api = createTRPCClient<AppRouter>({
  links: [
    httpBatchLink({ url: `${process.env["API_URL"] ?? "http://127.0.0.1:4000"}/trpc` }),
  ],
});
