import { screen, within } from "@testing-library/react";
import { http } from "msw";
import { describe, expect, it } from "vitest";

import { addTasks } from "../../test/archive.ts";
import { renderApp } from "../../test/render.tsx";
import { server } from "../../test/server.ts";
import { aTask } from "../../test/tasks.ts";
import { trpcError } from "../../test/trpc.ts";

describe("complete task", () => {
  it("completes the task and stops offering to complete it", async () => {
    addTasks(aTask({ title: "Still to do" }));

    const { user } = await renderApp();

    await user.click(await screen.findByRole("button", { name: "Complete" }));

    const row = screen.getByText("Still to do").closest("tr")!;
    expect(await within(row).findByText("Completed")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Complete" })).not.toBeInTheDocument();
  });

  it("says so when the task is gone, and leaves the row as it was", async () => {
    addTasks(aTask({ title: "Still to do" }));
    server.use(
      http.post("/api/trpc/tasks.complete", () =>
        trpcError("NOT_FOUND", "task not found"),
      ),
    );

    const { user } = await renderApp();

    await user.click(await screen.findByRole("button", { name: "Complete" }));

    expect(await screen.findByText("Couldn't complete that task")).toBeInTheDocument();
    const row = screen.getByText("Still to do").closest("tr")!;
    expect(within(row).getByText("Open")).toBeInTheDocument();
  });
});
