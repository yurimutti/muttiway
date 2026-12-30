import type { Note } from "../note.ts";

export type ListNotesDeps = {
  selectNotesByOwner: (owner: string) => Note[];
};

export function listNotes(deps: ListNotesDeps, input: { owner: string }): Note[] {
  return deps.selectNotesByOwner(input.owner).map(({ id, text }) => ({ id, text }));
}
