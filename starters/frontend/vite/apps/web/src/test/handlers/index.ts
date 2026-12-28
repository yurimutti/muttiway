import { tasksHandlers } from "./tasks.ts";

// Why: only happy paths live here; a failure a test needs is a `server.use()` override inside that test, visible next to the assertion that depends on it.
export const handlers = [...tasksHandlers];
