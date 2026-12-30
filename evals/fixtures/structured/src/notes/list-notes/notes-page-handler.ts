import type { IncomingMessage, ServerResponse } from "node:http";
import { listNotesDeps } from "../../composition/index.ts";
import { sendHtml } from "../../libs/http.ts";
import { listNotes } from "./list-notes.ts";
import { notesPage } from "./notes-page.ts";

export function handleNotesPage(_request: IncomingMessage, response: ServerResponse, owner: string) {
  sendHtml(response, 200, notesPage(owner, listNotes(listNotesDeps, { owner })));
}
