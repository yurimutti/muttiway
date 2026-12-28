import { HttpResponse } from "msw";

// Why: the envelope and the code table are tRPC's wire format over HTTP, restated because nothing outside `libs/` imports `@trpc/*`.
const ERRORS = {
  NOT_FOUND: { httpStatus: 404, code: -32004 },
  UNPROCESSABLE_CONTENT: { httpStatus: 422, code: -32022 },
  INTERNAL_SERVER_ERROR: { httpStatus: 500, code: -32603 },
} as const;

export function trpcResult(data?: unknown) {
  return HttpResponse.json({ result: { data } });
}

export function trpcError(code: keyof typeof ERRORS, message: string) {
  const { httpStatus, code: rpcCode } = ERRORS[code];
  return HttpResponse.json(
    { error: { message, code: rpcCode, data: { code, httpStatus } } },
    { status: httpStatus },
  );
}

export function trpcInput<Input>(request: Request): Input {
  return JSON.parse(new URL(request.url).searchParams.get("input") ?? "{}");
}
