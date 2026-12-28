import { screen, within } from "@testing-library/react";
import { http } from "msw";
import { describe, expect, it } from "vitest";

import { addTasks } from "../../test/archive.ts";
import { mainContent, renderApp } from "../../test/render.tsx";
import { server } from "../../test/server.ts";
import { aTask } from "../../test/tasks.ts";
import { trpcError } from "../../test/trpc.ts";

// Why: through a route, over HTTP, reading what a person would read; an assertion on a handler or a query key is about how the screen is written, not what it does.
describe("tasks list", () => {
  it("lists each task with its status", async () => {
    addTasks(
      aTask({ title: "Still to do" }),
      aTask({ title: "Already done", status: "completed" }),
    );

    await renderApp();

    const open = (await screen.findByText("Still to do")).closest("tr")!;
    const done = screen.getByText("Already done").closest("tr")!;
    expect(within(open).getByText("Open")).toBeInTheDocument();
    expect(within(done).getByText("Completed")).toBeInTheDocument();
  });

  it("offers to complete only what is still open", async () => {
    addTasks(
      aTask({ title: "Still to do" }),
      aTask({ title: "Already done", status: "completed" }),
    );

    await renderApp();

    const open = (await screen.findByText("Still to do")).closest("tr")!;
    const done = screen.getByText("Already done").closest("tr")!;
    expect(within(open).getByRole("button", { name: "Complete" })).toBeInTheDocument();
    expect(
      within(done).queryByRole("button", { name: "Complete" }),
    ).not.toBeInTheDocument();
  });

  it("pages through a long list", async () => {
    addTasks(...Array.from({ length: 30 }, () => aTask()));

    const { user } = await renderApp();

    expect(await screen.findByText("1–25 / 30")).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(await screen.findByText("26–30 / 30")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("keeps the page that arrived in the URL", async () => {
    addTasks(...Array.from({ length: 30 }, () => aTask()));

    await renderApp({ path: "/tasks?page=2" });

    expect(await screen.findByText("26–30 / 30")).toBeInTheDocument();
  });

  it("says there are no tasks yet when the list is empty", async () => {
    await renderApp();

    expect(
      await mainContent().findByText("No tasks yet. Create the first one."),
    ).toBeInTheDocument();
  });

  it("shows one table error row when the list could not be read", async () => {
    server.use(
      http.get("/api/trpc/tasks.list", () => trpcError("INTERNAL_SERVER_ERROR", "boom")),
    );

    await renderApp();

    expect(await screen.findByText("Couldn't load tasks.")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Task" })).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Status" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
    expect(
      screen.queryByText("No tasks yet. Create the first one."),
    ).not.toBeInTheDocument();
  });

  it("does not present stale rows as success when a refetch fails", async () => {
    addTasks(...Array.from({ length: 30 }, () => aTask({ title: "stale-task" })));

    const { user } = await renderApp();
    expect(await screen.findAllByText("stale-task")).toHaveLength(25);

    server.use(
      http.get("/api/trpc/tasks.list", () => trpcError("INTERNAL_SERVER_ERROR", "boom")),
    );

    await user.click(screen.getByRole("button", { name: "Next" }));

    expect(await screen.findByText("Couldn't load tasks.")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "Task" })).toBeInTheDocument();
    expect(screen.queryByText("stale-task")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Try again" })).not.toBeInTheDocument();
  });

  it("raises the backend banner when the API answers with a server error", async () => {
    server.use(
      http.get("/api/trpc/tasks.list", () => trpcError("INTERNAL_SERVER_ERROR", "boom")),
    );

    await renderApp();

    expect(
      await screen.findByText("Backend unavailable · Reload the page to try again"),
    ).toBeInTheDocument();
  });
});
