import { notesRepository } from "../repositories/notes-repository.ts";

export type Note = { id: number; text: string };

export const notesService = {
  listFor(owner: string): Note[] {
    return notesRepository.findByOwner(owner).map(({ id, text }) => ({ id, text }));
  },
};
