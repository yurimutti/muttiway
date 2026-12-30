import { DatabaseSync } from "node:sqlite";

type NoteRow = { id: number; owner: string; text: string };

export function openDatabase(file: string) {
  const database = new DatabaseSync(file);
  database.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      owner TEXT NOT NULL,
      text TEXT NOT NULL
    )
  `);

  return {
    insertNote(owner: string, text: string): NoteRow {
      return database
        .prepare("INSERT INTO notes (owner, text) VALUES (?, ?) RETURNING id, owner, text")
        .get(owner, text) as NoteRow;
    },
    selectNotesByOwner(owner: string): NoteRow[] {
      return database
        .prepare("SELECT id, owner, text FROM notes WHERE owner = ? ORDER BY id")
        .all(owner) as NoteRow[];
    },
  };
}
