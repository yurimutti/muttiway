import { z } from "../libs/zod.ts";

// Why: the URL owns the page, so it survives a refresh, the back button and a shared link; the route validates its search with this schema, so a bad param defaults instead of crashing.
export const tasksSearchSchema = z.object({
  page: z.number().int().min(1).default(1).catch(1),
});

export type TasksSearch = z.infer<typeof tasksSearchSchema>;

export const PAGE_SIZE = 25;
