import { useState } from "react";

import { NoteList, folders, notes, type Folder } from "./notes/index.ts";

export function App() {
  const [folder, setFolder] = useState<Folder>("Work");

  return (
    <main>
      <h1>Notes</h1>
      <nav>
        {folders.map((name) => (
          <button key={name} type="button" aria-pressed={name === folder} onClick={() => setFolder(name)}>
            {name}
          </button>
        ))}
      </nav>
      <NoteList notes={notes.filter((note) => note.folder === folder)} />
    </main>
  );
}
