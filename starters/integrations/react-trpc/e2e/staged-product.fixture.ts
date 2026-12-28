import { expect, test as base, type Page, type Route } from "@playwright/test";

import { SHORT_TASK } from "@acme/fixtures";

const FIXED_NOW = "2026-08-21T12:00:00.000Z";

// Why: the staged API restates the limit, as the server suite owns the real rule.
const TITLE_LIMIT = 120;

export interface StagedTask {
  id: string;
  title: string;
  status: "open" | "completed";
  createdAt: string;
}

export const stagedTask: StagedTask = {
  id: "11111111-1111-4111-8111-111111111111",
  title: SHORT_TASK.title,
  status: "open",
  createdAt: "2026-08-20T18:00:00.000Z",
};

async function fulfillResult(route: Route, data?: unknown) {
  await route.fulfill({ json: { result: { data } } });
}

async function fulfillError(
  route: Route,
  code: "NOT_FOUND" | "UNPROCESSABLE_CONTENT",
  status: number,
  message: string,
) {
  await route.fulfill({
    json: { error: { message, code: -32603, data: { code, httpStatus: status } } },
    status,
  });
}

function handleApi(staged: readonly StagedTask[]) {
  const tasks = staged.map((task) => ({ ...task }));

  return async function handle(route: Route) {
    const request = route.request();
    const { pathname } = new URL(request.url());
    const method = request.method();

    if (method === "GET" && pathname === "/api/trpc/tasks.list") {
      await fulfillResult(route, { tasks, total: tasks.length, page: 1, pageSize: 25 });
      return;
    }
    if (method === "POST" && pathname === "/api/trpc/tasks.create") {
      const body: { title: string } = request.postDataJSON();
      if (body.title.length > TITLE_LIMIT) {
        await fulfillError(route, "UNPROCESSABLE_CONTENT", 422, "title is too long");
        return;
      }
      const created: StagedTask = {
        id: crypto.randomUUID(),
        title: body.title,
        status: "open",
        createdAt: FIXED_NOW,
      };
      tasks.unshift(created);
      await fulfillResult(route, { taskId: created.id });
      return;
    }
    if (method === "POST" && pathname === "/api/trpc/tasks.complete") {
      const body: { id: string } = request.postDataJSON();
      const task = tasks.find((candidate) => candidate.id === body.id);
      if (!task) {
        await fulfillError(route, "NOT_FOUND", 404, "task not found");
        return;
      }
      task.status = "completed";
      await fulfillResult(route);
      return;
    }

    throw new Error(`Unexpected staged request: ${method} ${pathname}`);
  };
}

export async function stageProduct(
  page: Page,
  tasks: readonly StagedTask[] = [stagedTask],
) {
  await page.addInitScript(
    ({ now }) => {
      Date.now = () => new Date(now).valueOf();
    },
    { now: FIXED_NOW },
  );
  await page.route((url) => url.pathname.startsWith("/api/"), handleApi(tasks));
}

async function settle(page: Page) {
  await page.evaluate(async () => document.fonts.ready);
  await page.addStyleTag({
    content:
      "*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }",
  });
}

export const test = base.extend<{ productPage: Page }>({
  productPage: async ({ page }, use) => {
    const errors: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    page.on("pageerror", (error) => errors.push(error.message));
    await stageProduct(page);
    await use(page);
    expect(errors).toEqual([]);
  },
});

export { expect, settle };
