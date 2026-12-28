import path from "node:path";

export const aliases = {
  "@acme/fixtures": path.resolve(import.meta.dirname, "./libs/fixtures"),
  "@acme/infra-db": path.resolve(import.meta.dirname, "./libs/infra/db"),
  "@acme/test-utils": path.resolve(import.meta.dirname, "./libs/test-utils"),
  "@acme/ui": path.resolve(import.meta.dirname, "./libs/ui/src"),
  "@acme/infra-logger": path.resolve(import.meta.dirname, "./libs/infra/logger/src"),
};

export const backendTest = {
  environment: "node" as const,
  globals: true,
  hookTimeout: 120_000,
  testTimeout: 120_000,
};
