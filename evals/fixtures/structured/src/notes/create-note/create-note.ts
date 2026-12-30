import type { Note } from "../note.ts";

export type CreateNoteDeps = {
  insertNote: (owner: string, text: string) => Note;
};

export const CREATE_NOTE_REFUSAL = { EMPTY_TEXT: "empty-text" } as const;

export type CreateNoteOutcome =
  | { ok: true; note: Note }
  | { ok: false; reason: typeof CREATE_NOTE_REFUSAL.EMPTY_TEXT };

export function createNote(
  deps: CreateNoteDeps,
  input: { owner: string; text: string },
): CreateNoteOutcome {
  const text = input.text.trim();
  if (text === "") return { ok: false, reason: CREATE_NOTE_REFUSAL.EMPTY_TEXT };

  const { id } = deps.insertNote(input.owner, text);
  return { ok: true, note: { id, text } };
}
