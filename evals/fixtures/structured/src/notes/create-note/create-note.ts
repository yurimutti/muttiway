import type { Note } from "../note.ts";

export type CreateNoteDeps = {
  insertNote: (owner: string, text: string) => Note;
};

export type CreateNoteOutcome = { ok: true; note: Note } | { ok: false; reason: "empty-text" };

export function createNote(
  deps: CreateNoteDeps,
  input: { owner: string; text: string },
): CreateNoteOutcome {
  const text = input.text.trim();
  if (text === "") return { ok: false, reason: "empty-text" };

  const { id } = deps.insertNote(input.owner, text);
  return { ok: true, note: { id, text } };
}
