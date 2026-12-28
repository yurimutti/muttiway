import { screen } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import { beforeEach, describe, expect, it } from "vitest";

import { SHORT_TASK, TASK_ABOVE_LIMIT, TASK_AT_LIMIT } from "@acme/fixtures";

import { addTasks } from "../../test/archive.ts";
import { renderApp } from "../../test/render.tsx";
import { server } from "../../test/server.ts";
import { aTask } from "../../test/tasks.ts";

async function openDialog() {
  const { user } = await renderApp();
  await screen.findByText("already-here");

  await user.click(screen.getByRole("button", { name: "New task" }));
  return user;
}

describe("create task", () => {
  beforeEach(() => {
    addTasks(aTask({ title: "already-here" }));
  });

  it("creates the task, closes the dialog and shows it in the list", async () => {
    const user = await openDialog();

    await user.type(screen.getByLabelText("Title"), SHORT_TASK.title);
    await user.click(screen.getByRole("button", { name: "Create" }));

    // Why: the refetched list is the receipt, and a successful create is the one thing that closes the dialog.
    expect(await screen.findByText(SHORT_TASK.title)).toBeInTheDocument();
    expect(screen.queryByText("Create a task")).not.toBeInTheDocument();
  });

  it("accepts a title at the limit", async () => {
    const user = await openDialog();

    await user.click(screen.getByLabelText("Title"));
    await user.paste(TASK_AT_LIMIT.title);
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByText(TASK_AT_LIMIT.title)).toBeInTheDocument();
  });

  it("asks for a title before sending anything", async () => {
    const user = await openDialog();

    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(await screen.findByText("Enter a title.")).toBeInTheDocument();
    expect(screen.getByText("Create a task")).toBeInTheDocument();
  });

  it("shows the server's refusal of a title above the limit and keeps the dialog open", async () => {
    const user = await openDialog();

    await user.click(screen.getByLabelText("Title"));
    await user.paste(TASK_ABOVE_LIMIT.title);
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(
      await screen.findByText("That title is too long. Shorten it and try again."),
    ).toBeInTheDocument();
    expect(screen.getByText("Create a task")).toBeInTheDocument();
    expect(screen.queryByText(TASK_ABOVE_LIMIT.title)).not.toBeInTheDocument();
  });

  it("drops the refusal once the title is edited", async () => {
    const user = await openDialog();

    await user.click(screen.getByLabelText("Title"));
    await user.paste(TASK_ABOVE_LIMIT.title);
    await user.click(screen.getByRole("button", { name: "Create" }));
    await screen.findByText("That title is too long. Shorten it and try again.");

    await user.type(screen.getByLabelText("Title"), "{Backspace}");

    expect(
      screen.queryByText("That title is too long. Shorten it and try again."),
    ).not.toBeInTheDocument();
  });

  it("says the task could not be created when the request fails for another reason", async () => {
    server.use(
      http.post("/api/trpc/tasks.create", () =>
        HttpResponse.json({ error: "boom" }, { status: 400 }),
      ),
    );
    const user = await openDialog();

    await user.type(screen.getByLabelText("Title"), SHORT_TASK.title);
    await user.click(screen.getByRole("button", { name: "Create" }));

    expect(
      await screen.findByText("Couldn't create that task. Try again."),
    ).toBeInTheDocument();
  });
});
