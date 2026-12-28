import path from "node:path";

import { SHORT_TASK } from "@acme/fixtures";

import { expect, settle, test } from "../staged-product.fixture.ts";

const output = path.resolve(
  import.meta.dirname,
  "../../apps/site/public/product/tasks.webp",
);

test("captures the tasks list", async ({ productPage: page }) => {
  await page.goto("/tasks");

  await expect(page.getByRole("cell", { name: SHORT_TASK.title })).toBeVisible();
  await settle(page);

  await page.screenshot({ path: output, type: "webp", quality: 92, scale: "css" });
});
