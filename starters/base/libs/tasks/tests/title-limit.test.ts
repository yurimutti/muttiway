import { SHORT_TASK, TASK_ABOVE_LIMIT, TASK_AT_LIMIT } from "@acme/fixtures";
import { expect, it } from "vitest";

import { isAboveLimit } from "../title-limit.ts";

it.each([
  [SHORT_TASK, false],
  [TASK_AT_LIMIT, false],
  [TASK_ABOVE_LIMIT, true],
])("%o is above the limit: %s", (task, expected) => {
  expect(isAboveLimit(task.title)).toBe(expected);
});
