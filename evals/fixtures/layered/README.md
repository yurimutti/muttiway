# Notes

A small app where each person keeps their own notes. It has no dependencies: Node runs the TypeScript files as they are.

```sh
npm start   # http://localhost:3000, or PORT
npm test
```

Notes are stored in the SQLite file named by `DATABASE_FILE`, `notes.db` when it is not set.

There is no sign-in yet. The `user` cookie names the person, and `/login?as=ana` sets it.

| Request | Answer |
| --- | --- |
| `GET /` | The page with the person's notes |
| `GET /notes` | `200` with the person's notes |
| `POST /notes` with `{ "text": "..." }` | `201` with the note, or `400` with `{ "error": "empty-text" }` |

Any request without the cookie gets `401`.

## Layers

A request goes down through three layers, and each one knows only the next.

| Folder | What it holds |
| --- | --- |
| `src/controllers` | Reads the request and writes the response |
| `src/services` | The rules |
| `src/repositories` | The SQL |
| `src/views` | The HTML of a page |
