import { TRPCClientError } from "../libs/trpc.ts";

export interface ApiErrorOptions {
  cause?: unknown;
}

export class ApiError extends Error {
  constructor(message = "API request failed", options: ApiErrorOptions = {}) {
    super(message, { cause: options.cause });
    this.name = new.target.name;
  }
}

export class NetworkError extends ApiError {}

export class CancelledError extends ApiError {}

export class InvalidResponseError extends ApiError {}

export function isNetworkError(error: unknown) {
  return error instanceof NetworkError;
}

export function isCancelledError(error: unknown) {
  return error instanceof CancelledError;
}

export function isInvalidResponseError(error: unknown) {
  return error instanceof InvalidResponseError;
}

export function isBaseApiError(error: unknown) {
  return error instanceof ApiError && error.constructor === ApiError;
}

export function isHttpError(error: unknown) {
  return error instanceof TRPCClientError;
}

export function isInfrastructureError(error: unknown) {
  return (
    error instanceof NetworkError ||
    (error instanceof TRPCClientError &&
      typeof error.data?.httpStatus === "number" &&
      error.data.httpStatus >= 500)
  );
}

export function normalizeApiError(error: unknown, message = "API request failed") {
  if (error instanceof ApiError) return error;

  // Why: the tRPC client wraps whatever its fetch threw, so the class `apiFetch` chose arrives as the cause.
  if (error instanceof TRPCClientError) {
    return error.cause instanceof ApiError ? error.cause : error;
  }

  if (error instanceof DOMException && error.name === "AbortError") {
    return new CancelledError(message, { cause: error });
  }

  return new ApiError(message, { cause: error });
}
