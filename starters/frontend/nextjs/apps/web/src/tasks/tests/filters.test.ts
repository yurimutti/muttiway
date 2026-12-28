import { describe, expect, it } from "vitest";

import { tasksSearchSchema } from "../filters.ts";

describe("the page in the URL", () => {
  it("defaults to the first page", () => {
    expect(tasksSearchSchema.parse({})).toEqual({ page: 1 });
  });

  it("keeps what it recognises", () => {
    expect(tasksSearchSchema.parse({ page: 3 })).toEqual({ page: 3 });
  });

  it("falls back instead of crashing the route on a hand-typed URL", () => {
    // Why: the route validates the search before the component exists, so a throw here would blank the screen rather than show the first page.
    expect(tasksSearchSchema.parse({ page: "banana" })).toEqual({ page: 1 });
    expect(tasksSearchSchema.parse({ page: -3 })).toEqual({ page: 1 });
    expect(tasksSearchSchema.parse({ page: 1.5 })).toEqual({ page: 1 });
  });
});
