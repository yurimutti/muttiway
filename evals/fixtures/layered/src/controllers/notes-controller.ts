import type { IncomingMessage, ServerResponse } from "node:http";
import { readJson, sendHtml, sendJson } from "../http.ts";
import { notesRepository } from "../repositories/notes-repository.ts";
import { notesService } from "../services/notes-service.ts";
import { notesPage } from "../views/notes-page.ts";

export const notesController = {
  list(_request: IncomingMessage, response: ServerResponse, owner: string) {
    sendJson(response, 200, notesService.listFor(owner));
  },

  async create(request: IncomingMessage, response: ServerResponse, owner: string) {
    const body = await readJson(request);
    const text =
      typeof body === "object" && body !== null && "text" in body && typeof body.text === "string"
        ? body.text.trim()
        : "";
    if (text === "") return sendJson(response, 400, { error: "empty-text" });

    const note = notesRepository.insert(owner, text);
    sendJson(response, 201, { id: note.id, text: note.text });
  },

  page(_request: IncomingMessage, response: ServerResponse, owner: string) {
    sendHtml(response, 200, notesPage(owner, notesService.listFor(owner)));
  },
};
