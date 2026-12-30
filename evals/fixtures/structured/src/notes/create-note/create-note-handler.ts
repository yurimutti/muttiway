import type { IncomingMessage, ServerResponse } from "node:http";
import { createNoteDeps } from "../../composition/index.ts";
import { readJson, sendJson } from "../../libs/http.ts";
import { createNote } from "./create-note.ts";

export async function handleCreateNote(
  request: IncomingMessage,
  response: ServerResponse,
  owner: string,
) {
  const body = await readJson(request);
  const text =
    typeof body === "object" && body !== null && "text" in body && typeof body.text === "string"
      ? body.text
      : "";

  const outcome = createNote(createNoteDeps, { owner, text });
  if (!outcome.ok) return sendJson(response, 400, { error: outcome.reason });

  sendJson(response, 201, outcome.note);
}
