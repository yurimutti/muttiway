import { db } from "../db.ts";

export type NoteRow = { id: number; owner: string; text: string };

export const notesRepository = {
  insert(owner: string, text: string): NoteRow {
    return db
      .prepare("INSERT INTO notes (owner, text) VALUES (?, ?) RETURNING id, owner, text")
      .get(owner, text) as NoteRow;
  },
  findByOwner(owner: string): NoteRow[] {
    return db.prepare("SELECT id, owner, text FROM notes WHERE owner = ? ORDER BY id").all(owner) as NoteRow[];
  },
};
