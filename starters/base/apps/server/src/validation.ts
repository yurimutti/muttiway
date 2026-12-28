import { z } from "zod";

export const idParamSchema = z.object({ id: z.string().uuid() });

// Why: a schema that says `string` beside a handler calling `.toISOString()` is two declarations that can disagree; this one converts.
export const wireDate = z.date().transform((value) => value.toISOString());
