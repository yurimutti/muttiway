import assert from "node:assert/strict";
import { test } from "node:test";
import { createNote } from "./create-note.ts";

const deps = {
  insertNote: (_owner: string, text: string) => ({ id: 7, text }),
};

test("keeps the note without the spaces around it", () => {
  const outcome = createNote(deps, { owner: "ana", text: "  buy milk  " });

  assert.deepEqual(outcome, { ok: true, note: { id: 7, text: "buy milk" } });
});

test("refuses a note with no text", () => {
  const outcome = createNote(deps, { owner: "ana", text: "   " });

  assert.deepEqual(outcome, { ok: false, reason: "empty-text" });
});
