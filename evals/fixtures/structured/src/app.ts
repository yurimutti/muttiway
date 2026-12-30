import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { sendJson, userOf } from "./libs/http.ts";
import { handleCreateNote, handleListNotes, handleNotesPage } from "./notes/index.ts";

type Handler = (
  request: IncomingMessage,
  response: ServerResponse,
  owner: string,
) => void | Promise<void>;

const routes: Record<string, Handler> = {
  "GET /": handleNotesPage,
  "GET /notes": handleListNotes,
  "POST /notes": handleCreateNote,
};

export function createApp() {
  return createServer(async (request, response) => {
    const url = new URL(request.url ?? "/", "http://localhost");

    if (request.method === "GET" && url.pathname === "/login") {
      const name = encodeURIComponent(url.searchParams.get("as") ?? "");
      response.writeHead(303, { "set-cookie": `user=${name}; Path=/; HttpOnly`, location: "/" });
      response.end();
      return;
    }

    const owner = userOf(request);
    if (!owner) return sendJson(response, 401, { error: "no-user" });

    const handler = routes[`${request.method} ${url.pathname}`];
    if (!handler) return sendJson(response, 404, { error: "not-found" });

    await handler(request, response, owner);
  });
}
