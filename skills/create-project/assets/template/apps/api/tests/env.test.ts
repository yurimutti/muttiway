import { expect, it } from "vitest";

import { resolveEnv } from "../src/env.ts";

const resolveWrongUrl = () => resolveEnv({ DATABASE_URL: "mysql://root:hunter2@db" });

it("names a bad variable without printing its value", () => {
  expect(resolveWrongUrl).toThrow("Invalid environment: DATABASE_URL");
  expect(resolveWrongUrl).not.toThrow(/hunter2/);
});
