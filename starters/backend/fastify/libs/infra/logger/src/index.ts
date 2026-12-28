import pino from "pino";

export type { Logger } from "pino";

export const loggerOptions = {
  level: process.env["LOG_LEVEL"] ?? "info",
  base: {
    service: process.env["SERVICE_NAME"] ?? "acme",
    environment: process.env["NODE_ENV"] ?? "development",
  },
  // Why: an Error's message and stack are non-enumerable, so without this `{ error }` is logged as `{}`.
  serializers: { error: pino.stdSerializers.err },
  redact: {
    paths: ["req.headers.authorization", "*.password", "*.token", "*.secret"],
    censor: "[REDACTED]",
  },
} satisfies pino.LoggerOptions;

export const logger = pino(loggerOptions);
