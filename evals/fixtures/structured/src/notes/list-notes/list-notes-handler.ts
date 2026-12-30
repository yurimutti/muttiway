import type { IncomingMessage, ServerResponse } from "node:http";
import { listNotesDeps } from "../../composition/index.ts";
import { sendJson } from "../../libs/http.ts";
import { listNotes } from "./list-notes.ts";

export function handleListNotes(_request: IncomingMessage, response: ServerResponse, owner: string) {
  sendJson(response, 200, listNotes(listNotesDeps, { owner }));
}
