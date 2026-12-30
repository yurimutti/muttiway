import { escapeHtml } from "../http.ts";
import type { Note } from "../services/notes-service.ts";

export function notesPage(owner: string, notes: Note[]): string {
  const items = notes.map((note) => `<li>${escapeHtml(note.text)}</li>`).join("");

  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Notes</title>
    <style>
      body { font-family: system-ui, sans-serif; max-width: 40rem; margin: 2rem auto; padding: 0 1rem; }
      form { display: flex; gap: 0.5rem; flex-wrap: wrap; }
      input { flex: 1; min-width: 12rem; padding: 0.5rem; font: inherit; }
      button { padding: 0.5rem 1rem; font: inherit; }
      li { padding: 0.5rem 0; border-bottom: 1px solid #ddd; }
    </style>
  </head>
  <body>
    <h1>Notes of ${escapeHtml(owner)}</h1>
    <form id="create-note">
      <label for="text">New note</label>
      <input id="text" name="text" required />
      <button type="submit">Add</button>
    </form>
    <ul>${items}</ul>
    <script>
      document.getElementById("create-note").addEventListener("submit", async (event) => {
        event.preventDefault();
        const text = new FormData(event.target).get("text");
        await fetch("/notes", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ text }),
        });
        location.reload();
      });
    </script>
  </body>
</html>`;
}
