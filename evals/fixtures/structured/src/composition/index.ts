import { openDatabase } from "../infra/database.ts";

const database = openDatabase(process.env["DATABASE_FILE"] ?? "notes.db");

export const createNoteDeps = { insertNote: database.insertNote };
export const listNotesDeps = { selectNotesByOwner: database.selectNotesByOwner };
