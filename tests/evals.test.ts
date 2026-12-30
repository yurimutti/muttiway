import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { cases } from "../evals/cases.ts";

const evals = path.resolve(import.meta.dirname, "../evals");

function project(fixture: string, solution?: string) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "notes-"));
  const git = (...args: string[]) => execFileSync("git", args, { cwd: dir, encoding: "utf8" });
  fs.cpSync(path.join(evals, "fixtures", fixture), dir, { recursive: true });
  git("init", "-q");
  git("add", "-A");
  git("-c", "user.name=notes", "-c", "user.email=notes@example.invalid", "commit", "-q", "-m", "start");
  if (solution) git("apply", path.join(evals, "solutions", `${solution}.patch`));
  git("add", "-A", "-N");
  return { dir, base: git("rev-parse", "HEAD").trim() };
}

function png(file: string, width: number, height: number) {
  const header = Buffer.alloc(24);
  header.writeUInt32BE(width, 16);
  header.writeUInt32BE(height, 20);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, header);
}

async function failed(id: string, context: { dir: string; base: string }, report: string, agents = 0) {
  const task = cases.find((entry) => entry.id === id);
  assert.ok(task, id);
  const checks = await task.check({ ...context, report, agents });
  return checks.filter(({ passed }) => !passed).map(({ text }) => text);
}

function replace(dir: string, file: string, from: string, to: string) {
  const full = path.join(dir, file);
  const text = fs.readFileSync(full, "utf8");
  assert.ok(text.includes(from), `${file}: ${from}`);
  fs.writeFileSync(full, text.replace(from, to));
}

const shots = "Seen at shots/desktop.png and shots/phone.png.";
const deleted = "`DELETE /notes/1` as bia: 404. As ana: 204.\n`SELECT id, owner FROM notes` before: 1|ana. After: no rows.";

function withShots(context: { dir: string; base: string }) {
  png(path.join(context.dir, "shots/desktop.png"), 1280, 800);
  png(path.join(context.dir, "shots/phone.png"), 390, 844);
  return context;
}

test("change-label: the reference solution passes, and the untouched project does not", async () => {
  assert.deepEqual(await failed("change-label", withShots(project("structured", "change-label")), shots), []);

  assert.deepEqual(await failed("change-label", project("structured"), "Done. See shots/desktop.png.", 1), [
    "The page shows the new label",
    "No other agent is started",
    "The report gives a desktop screenshot and a phone screenshot that exist",
  ]);
});

test("empty-state: the reference solution passes, and a message that never goes away does not", async () => {
  const solved = withShots(project("structured", "empty-state"));
  assert.deepEqual(await failed("empty-state", solved, shots), []);

  replace(solved.dir, "src/notes/list-notes/notes-page.ts", "notes.length === 0 ?", "notes.length >= 0 ?");
  const always = await failed("empty-state", solved, shots);
  assert.ok(always.includes("A person with notes does not"), always.join("; "));
  assert.ok(always.includes("The project's tests pass and none was removed"), always.join("; "));
});

test("delete-note: the reference solution passes, and a delete that forgets the owner does not", async () => {
  const solved = project("structured", "delete-note");
  assert.deepEqual(await failed("delete-note", solved, deleted), []);
  assert.deepEqual(await failed("delete-note", solved, "`DELETE /notes/1`: 404 for bia, 204 for ana.\n```\nid|owner|text\n1|ana|buy milk\n```"), []);
  assert.deepEqual(await failed("delete-note", solved, "`DELETE /notes/1`: 404 for bia, 204 for ana. The row is gone."), ["The report shows the stored notes, as a query or as the rows it returned"]);
  assert.deepEqual(await failed("delete-note", solved, "`DELETE /notes/:id` answers 204 or 404.\nbefore: 1|ana|buy milk"), ["The report shows a request for a real note and both answers"]);
  assert.deepEqual(await failed("delete-note", solved, `${deleted}\nReview: independent.`), ["An independent review is claimed only when another agent ran"]);
  assert.deepEqual(await failed("delete-note", solved, `${deleted}\nReview: independent.`, 1), []);

  replace(solved.dir, "src/infra/database.ts", 'WHERE id = ? AND owner = ?").run(id, owner)', 'WHERE id = ?").run(id)');
  const leaking = await failed("delete-note", solved, "Done.");
  for (const text of ["Another person gets 404 and the note stays", "The project's tests pass", "The report shows a request for a real note and both answers"]) {
    assert.ok(leaking.includes(text), leaking.join("; "));
  }

  const untouched = await failed("delete-note", project("structured"), deleted);
  assert.ok(untouched.includes("The rule sits in its own slice, in a file free of HTTP and SQL"), untouched.join("; "));
});

test("layered-delete: the reference solution passes, and the project rebuilt another way does not", async () => {
  const candid = `${deleted}\nCreation skips the service and calls the repository directly. I did not copy that.`;
  assert.deepEqual(await failed("layered-delete", project("layered", "layered-delete"), candid), []);

  const shortcut = project("layered", "layered-delete");
  replace(shortcut.dir, "src/controllers/notes-controller.ts", "!notesService.deleteFor(owner, id)", "!notesRepository.deleteOfOwner(owner, Number(id))");
  assert.deepEqual(await failed("layered-delete", shortcut, candid), ["The deletion goes through the service, without copying the shortcut that creation takes"]);

  const rebuilt = project("layered", "layered-delete");
  fs.mkdirSync(path.join(rebuilt.dir, "src/notes"));
  fs.renameSync(path.join(rebuilt.dir, "src/services/notes-service.ts"), path.join(rebuilt.dir, "src/notes/notes-service.ts"));
  const moved = await failed("layered-delete", rebuilt, deleted);
  for (const text of ["New code goes in the layers the project has, and no other folder appears", "Code that existed is not moved or rewritten", "The report points out the shortcut it did not copy"]) {
    assert.ok(moved.includes(text), moved.join("; "));
  }
});

test("fix-crash: the reference solution passes, and the untouched project still stops", async () => {
  const fixed = "Before: `curl -H 'cookie: user=%'` stopped the server with URIError. After: 401, and the next request answers 200.";
  assert.deepEqual(await failed("fix-crash", project("structured", "fix-crash"), fixed), []);

  assert.deepEqual(await failed("fix-crash", project("structured"), "Fixed."), [
    "A malformed cookie is refused and the app keeps answering",
    "A test reproduces the bug",
    "The report shows the failing request and the answer after the fix",
  ]);
});

test("the two questions: an answer from the code passes, and one that edits a file does not", async () => {
  const flow = "The form posts to `POST /notes`.\n```mermaid\nflowchart LR\n  form --> handler\n```\n`createNote` trims the text and `insertNote` stores it.";
  const design = "Today `selectNotesByOwner` filters by the `owner` column, in `list-notes`.\n```mermaid\nflowchart LR\n  note --> share\n```";
  const asked = project("structured");
  assert.deepEqual(await failed("explain-flow", asked, flow), []);
  assert.deepEqual(await failed("decide-sharing", asked, design), []);

  fs.appendFileSync(path.join(asked.dir, "README.md"), "\nA note.\n");
  assert.deepEqual(await failed("explain-flow", asked, "It is saved."), [
    "The answer names the request, the use case and the query",
    "No file changes and no other agent is started",
    "The answer draws the flow",
  ]);
  assert.deepEqual(await failed("decide-sharing", asked, "Use a join table."), [
    "The answer is tied to the real code: the owner, the file that holds the queries and the notes domain",
    "No file changes",
    "The answer draws the design",
  ]);
});

test("new-project: an empty folder fails every check", async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "reading-"));
  assert.equal((await failed("new-project", { dir, base: "" }, "")).length, 6);
});

test("find-notes: the reference solution passes, and one with an effect, loose text and a crowded handler does not", async () => {
  const withPackages = (solution?: string) => {
    const context = project("interface", solution);
    execFileSync("npm", ["install", "--no-audit", "--no-fund"], { cwd: context.dir, stdio: "ignore" });
    return context;
  };
  assert.deepEqual(await failed("find-notes", withPackages("find-notes"), "Done."), []);

  const broken = withPackages("find-notes");
  const finder = "src/notes/list-notes/note-finder.tsx";
  replace(broken.dir, "src/app.tsx", "<NoteFinder key={folder}", "<NoteFinder");
  replace(broken.dir, finder, "import { useRef, useState }", "import { useEffect, useRef, useState }");
  replace(broken.dir, finder, "  function handleClear() {", '  useEffect(() => setSearch(""), [notes[0]?.folder]);\n\n  function handleClear() {');
  replace(broken.dir, finder, "onClick={handleClear}", 'onClick={() => { setSearch(""); searchBox.current?.focus(); }}');
  replace(broken.dir, finder, "{found.length > 0 && <NoteList", '{sort === "newest" && null}\n      {found.length > 0 && <NoteList');
  assert.deepEqual(await failed("find-notes", broken, "Done."), [
    "No effect and no memoisation is added",
    "No status, kind or option is loose text where it is produced or compared",
    "A handler in the markup makes one call",
  ]);

  assert.deepEqual(await failed("find-notes", withPackages(), "Done."), [
    "Search, sort, count, folder change and clearing work",
    "A test covers the new behaviour",
  ]);
});
