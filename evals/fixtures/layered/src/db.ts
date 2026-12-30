import { DatabaseSync } from "node:sqlite";

export const db = new DatabaseSync(process.env["DATABASE_FILE"] ?? "notes.db");

db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner TEXT NOT NULL,
    text TEXT NOT NULL
  )
`);
