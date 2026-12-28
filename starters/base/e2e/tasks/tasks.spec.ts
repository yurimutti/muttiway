import { expect, test } from "@playwright/test";

import { TASK_ABOVE_LIMIT } from "@acme/fixtures";

import { stagedTask, stageProduct } from "../staged-product.fixture.ts";

const NEW_TITLE = "Book the dentist";

test.beforeEach(async ({ page }) => {
  await stageProduct(page);
});

test("lists the tasks the API holds", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveURL(/\/tasks\?page=1$/);
  const row = page.getByRole("row", { name: stagedTask.title });
  await expect(row.getByText("Open")).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("tasks-list.png") });
});

test("creates a task and shows it in the list", async ({ page }) => {
  await page.goto("/tasks");

  await page.getByRole("button", { name: "New task" }).click();
  const dialog = page.getByRole("dialog", { name: "Create a task" });
  await dialog.getByLabel("Title").fill(NEW_TITLE);
  await page.screenshot({ path: test.info().outputPath("create-dialog-filled.png") });
  await dialog.getByRole("button", { name: "Create" }).click();

  await expect(dialog).toBeHidden();
  await expect(page.getByRole("cell", { name: NEW_TITLE })).toBeVisible();
});

test("a title above the limit keeps the dialog open with the reason", async ({
  page,
}) => {
  await page.goto("/tasks");

  await page.getByRole("button", { name: "New task" }).click();
  const dialog = page.getByRole("dialog", { name: "Create a task" });
  await dialog.getByLabel("Title").fill(TASK_ABOVE_LIMIT.title);
  await dialog.getByRole("button", { name: "Create" }).click();

  await expect(
    dialog.getByText("That title is too long. Shorten it and try again."),
  ).toBeVisible();
  await page.screenshot({ path: test.info().outputPath("title-too-long.png") });
});

test("completes a task", async ({ page }) => {
  await page.goto("/tasks");

  const row = page.getByRole("row", { name: stagedTask.title });
  await row.getByRole("button", { name: "Complete" }).click();

  await expect(row.getByText("Completed")).toBeVisible();
  await expect(row.getByRole("button", { name: "Complete" })).toBeHidden();
});
