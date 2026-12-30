import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { notesController } from "./controllers/notes-controller.ts";
import { sendJson, userOf } from "./http.ts";

type Handler = (
  request: IncomingMessage,
  response: ServerResponse,
  owner: string,
) => void | Promise<void>;

const routes: Record<string, Handler> = {
  "GET /": notesController.page,
  "GET /notes": notesController.list,
  "POST /notes": notesController.create,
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
