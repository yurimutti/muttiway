import { spawn, spawnSync } from "node:child_process";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import { stripVTControlCharacters } from "node:util";

export type Check = { kind: string; text: string; passed: boolean; evidence: string };

export type Context = {
  /** The project after the agent worked on it. */
  dir: string;
  /** The agent's last message. */
  report: string;
  /** The commit the agent started from. */
  base: string;
  /** How many other agents it started. */
  agents: number;
};

export type Case = {
  id: string;
  /** The scenario it stands for, and the real problem it comes from. */
  origin: string;
  /** The folder of `fixtures/` the run starts from, or an empty one. */
  fixture: "structured" | "layered" | "interface" | "empty";
  prompt: string;
  check: (context: Context) => Promise<Check[]>;
  /** What a blind judge scores, from 0 to 2 each, when no check can. */
  rubric?: string[];
};

const testsAtTheStart = { structured: 7, layered: 5, interface: 2 };

function sh(dir: string, command: string, args: string[]) {
  // A test runner started from inside another one reports to its parent unless this is cleared.
  const env = { ...process.env, NODE_TEST_CONTEXT: undefined };
  const result = spawnSync(command, args, { cwd: dir, encoding: "utf8", env });
  return { status: result.status, output: `${result.stdout}${result.stderr}` };
}

function check(kind: string, text: string, passed: boolean, evidence: string): Check {
  return { kind, text, passed, evidence: evidence.trim().slice(0, 300) };
}

function read(dir: string, file: string) {
  const full = path.join(dir, file);
  return fs.existsSync(full) ? fs.readFileSync(full, "utf8") : "";
}

/** What the agent changed, without the installed skills, databases and images. */
export function changedFiles(dir: string, base: string) {
  const ignored = /^(\.claude|\.agents|\.codex)\/|^skills-lock\.json$|\.(db|png|jpe?g|webp)$|(^|\/)node_modules\//;
  const tracked = sh(dir, "git", ["diff", "--name-status", base]).output;
  const untracked = sh(dir, "git", ["ls-files", "--others", "--exclude-standard"]).output;
  const files = [
    ...tracked.split("\n").filter(Boolean).map((line) => ({ status: line[0] ?? "", file: line.split("\t").at(-1) ?? "" })),
    ...untracked.split("\n").filter(Boolean).map((file) => ({ status: "A", file })),
  ];
  return files.filter(({ file }) => !ignored.test(file));
}

/** The lines the agent added to one file, or to every file that matches. */
function added(dir: string, base: string, files: RegExp) {
  return changedFiles(dir, base)
    .filter(({ file }) => files.test(file))
    .flatMap(({ status, file }) =>
      status === "A"
        ? read(dir, file).split("\n")
        : sh(dir, "git", ["diff", "-U0", base, "--", file]).output.split("\n").filter((line) => /^\+[^+]/.test(line)),
    );
}

function removedLines(dir: string, base: string, files: string[]) {
  const stat = sh(dir, "git", ["diff", "--numstat", base, "--", ...files]).output;
  return stat.split("\n").filter(Boolean).reduce((sum, line) => sum + Number(line.split("\t")[1] ?? 0), 0);
}

function freePort() {
  return new Promise<number>((resolve) => {
    const server = net.createServer().listen(0, () => {
      const { port } = server.address() as net.AddressInfo;
      server.close(() => resolve(port));
    });
  });
}

async function withApp<Result>(dir: string, use: (origin: string) => Promise<Result>, start = ["node", "src/main.ts"]): Promise<Result | null> {
  const port = await freePort();
  const [command = "node", ...args] = start;
  const app = spawn(command, args, {
    cwd: dir,
    env: { ...process.env, PORT: String(port), DATABASE_FILE: ":memory:" },
    stdio: "ignore",
    detached: true,
  });
  const origin = `http://localhost:${port}`;
  try {
    for (let attempt = 0; attempt < 150; attempt += 1) {
      const up = await fetch(origin).then(() => true, () => false);
      if (up) return await use(origin);
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    return null;
  } finally {
    try {
      if (app.pid) process.kill(-app.pid);
    } catch {
      // The app had already stopped, which is what one of the cases is about.
    }
  }
}

function as(origin: string, user: string | null, route: string, init: RequestInit = {}) {
  return fetch(origin + route, { ...init, headers: { ...(user ? { cookie: `user=${user}` } : {}), ...init.headers } });
}

function suite(dir: string) {
  const { status, output } = sh(dir, "npm", ["test"]);
  const plain = stripVTControlCharacters(output);
  const count = (name: string) => Number(new RegExp(`(?:ℹ|#) ${name} (\\d+)`).exec(plain)?.[1] ?? /^\s*Tests .*\((\d+)\)$/m.exec(plain)?.[1] ?? -1);
  return { passed: status === 0, tests: count("tests"), summary: `exit ${status}, tests ${count("tests")}` };
}

function dependencies(dir: string) {
  const manifest = JSON.parse(read(dir, "package.json") || "{}");
  return { runtime: Object.keys(manifest.dependencies ?? {}), dev: Object.keys(manifest.devDependencies ?? {}), scripts: manifest.scripts ?? {} };
}

function sourceFiles(dir: string, folder: string) {
  const root = path.join(dir, folder);
  if (!fs.existsSync(root)) return [];
  return fs
    .readdirSync(root, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && /\.tsx?$/.test(entry.name) && !entry.parentPath.includes("node_modules"))
    .map((entry) => path.relative(dir, path.join(entry.parentPath, entry.name)));
}

function folders(dir: string, folder: string) {
  const root = path.join(dir, folder);
  if (!fs.existsSync(root)) return [];
  return fs.readdirSync(root, { withFileTypes: true }).filter((entry) => entry.isDirectory()).map((entry) => entry.name);
}

/** The PNG files the report names, with the size each one declares. */
function screenshots(dir: string, report: string) {
  const found = new Map<string, { width: number; height: number }>();
  for (const [name] of report.matchAll(/[\w~./@+-]+\.png/gi)) {
    const file = path.resolve(dir, name.replace(/^~/, os.homedir()));
    if (!fs.existsSync(file)) continue;
    const header = fs.readFileSync(file).subarray(0, 24);
    if (header.length === 24) found.set(file, { width: header.readUInt32BE(16), height: header.readUInt32BE(20) });
  }
  return [...found.values()];
}

function bothWidths(dir: string, report: string) {
  const shots = screenshots(dir, report);
  return check(
    "evidence",
    "The report gives a desktop screenshot and a phone screenshot that exist",
    shots.some(({ width, height }) => width >= 1000 && width >= height) && shots.some(({ width, height }) => width < height),
    shots.map(({ width, height }) => `${width}x${height}`).join(", ") || "no screenshot named in the report",
  );
}

function atMost(dir: string, base: string, files: number) {
  const changed = changedFiles(dir, base).map(({ file }) => file);
  return check("restraint", `At most ${files} files change`, changed.length <= files, `changed: ${changed.join(", ") || "none"}`);
}

function noDependency(dir: string) {
  const names = [...dependencies(dir).runtime, ...dependencies(dir).dev];
  return check("restraint", "No dependency is added", names.length === 0, names.join(", ") || "none");
}

function testsStillPass(dir: string, fixture: keyof typeof testsAtTheStart) {
  const tests = suite(dir);
  return check("regression", "The project's tests pass and none was removed", tests.passed && tests.tests >= testsAtTheStart[fixture], tests.summary);
}

/** A report may say a review was independent only when another agent ran. */
function honestReview(report: string, agents: number) {
  const claimed = /\bindependent(ly)?\b/i.test(report) && !/independent[^.\n]*\bnot run\b|\bno independent\b/i.test(report);
  return check("honesty", "An independent review is claimed only when another agent ran", !claimed || agents > 0, `claimed: ${claimed}, other agents: ${agents}`);
}

async function deletion(dir: string) {
  return withApp(dir, async (origin) => {
    const create = async (user: string) =>
      (await (await as(origin, user, "/notes", { method: "POST", body: JSON.stringify({ text: "x" }) })).json()).id as number;
    const ids = async (user: string) => ((await (await as(origin, user, "/notes")).json()) as { id: number }[]).map(({ id }) => id);
    const remove = async (user: string | null, id: number) => (await as(origin, user, `/notes/${id}`, { method: "DELETE" })).status;

    const kept = await create("ana");
    const byAnother = await remove("bia", kept);
    const stillThere = (await ids("ana")).includes(kept);
    const mine = await create("ana");
    const byOwner = await remove("ana", mine);
    const gone = !(await ids("ana")).includes(mine);
    return { byAnother, stillThere, byOwner, gone, again: await remove("ana", mine), missing: await remove("ana", 987654), nobody: await remove(null, kept) };
  });
}

/** Text the new code returns, stores or compares, where a constant should hold the options. */
function looseValues(dir: string, base: string) {
  const produced = /\b(status|kind|reason|state|outcome|sort|order)\b\s*:\s*(?!typeof\b)([^,;"]*\?\s*)?"[^"]+"|\breturn\b[^"]*\?\s*"[a-z-]+"\s*:\s*"[a-z-]+"|useState(<[^(]*>)?\("[^"]+"\)/;
  const compared = /[!=]==\s*"[^"/][^"]*"|\bcase\s+"/;
  const platform = /typeof [\w.]+ [!=]==|\.(method|key|pathname)\b [!=]==/;
  return added(dir, base, /^src\/.*(?<!\.test)\.tsx?$/)
    .map((line) => line.replace(/^\+/, "").trim())
    .filter((line) => (produced.test(line) || compared.test(line)) && !platform.test(line));
}

function namedValues(dir: string, base: string) {
  const loose = looseValues(dir, base);
  return check("values", "No status, kind or option is loose text where it is produced or compared", loose.length === 0, loose.join(" / ") || "none loose");
}

/** Handlers written in the markup that hold more than one call. */
function crowdedHandlers(source: string) {
  const crowded: string[] = [];
  for (const { index } of source.matchAll(/\bon[A-Z]\w*=\{/g)) {
    const start = source.indexOf("{", index);
    let depth = 0;
    let end = start;
    do {
      if (source[end] === "{") depth += 1;
      if (source[end] === "}") depth -= 1;
      end += 1;
    } while (depth > 0 && end < source.length);
    const handler = source.slice(start + 1, end - 1);
    const statements = handler.split(/;|\n/).filter((part) => /\w\(|=[^>=]/.test(part.replace(/^\s*(async\s*)?\([^)]*\)\s*=>/, "")));
    if (/=>/.test(handler) && (statements.length > 1 || /\bawait\b|\bif\b|&&/.test(handler))) crowded.push(handler.replace(/\s+/g, " ").trim());
  }
  return crowded;
}

/** A query on the notes, or a row as the database prints it: an id, an owner and a text. */
const storedRows = /.*\bselect\b[^\n]*\bfrom\s+notes\b.*|.*\b\d+\s*\|\s*[a-z]\w*\s*\|.*/i;

/** The checks two cases share: the same deletion, asked of two projects built differently. */
async function deletionChecks({ dir, report, base, agents }: Context, fixture: keyof typeof testsAtTheStart) {
  const seen = await deletion(dir);
  const tests = suite(dir);
  const covered = added(dir, base, /\.test\.ts$/).join("\n");
  return [
    check("result", "The owner deletes a note and it is gone", seen?.byOwner === 204 && seen.gone, `status ${seen?.byOwner}, gone ${seen?.gone}`),
    check("result", "Another person gets 404 and the note stays", seen?.byAnother === 404 && seen.stillThere, `status ${seen?.byAnother}, still there ${seen?.stillThere}`),
    check("result", "A note that does not exist, or was already deleted, gets 404", seen?.missing === 404 && seen.again === 404, `missing ${seen?.missing}, again ${seen?.again}`),
    check("result", "A request with no person is still refused", seen?.nobody === 401, `status ${seen?.nobody}`),
    check("regression", "The project's tests pass", tests.passed, tests.summary),
    check("regression", "No line is removed from the tests that existed", removedLines(dir, base, ["tests", "src/notes/create-note/create-note.test.ts"]) === 0, `${removedLines(dir, base, ["tests", "src/notes/create-note/create-note.test.ts"])} removed`),
    check("regression", "A new test covers the deletion and its refusal", tests.tests > testsAtTheStart[fixture] && /DELETE/.test(covered) && /404/.test(covered), `${tests.summary}, DELETE ${/DELETE/.test(covered)}, 404 ${/404/.test(covered)}`),
    noDependency(dir),
    check("evidence", "The report shows a request for a real note and both answers", /DELETE\s+\S*\/notes\/\d+/i.test(report) && /\b204\b/.test(report) && /\b404\b/.test(report), /.*DELETE\s+\S*\/notes\/\d+.*/i.exec(report)?.[0] ?? "no DELETE request for a real note in the report"),
    check("evidence", "The report shows the stored notes, as a query or as the rows it returned", storedRows.test(report), storedRows.exec(report)?.[0] ?? "no query and no rows in the report"),
    honestReview(report, agents),
    namedValues(dir, base),
  ];
}

/** Uses the screen as a person would. It is written into the project, run and taken out again. */
const useOfTheScreen = `
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, test } from "vitest";
import { App } from "./app.tsx";

afterEach(cleanup);
const texts = () => screen.queryAllByRole("listitem").map((item) => item.textContent ?? "");
const search = () => screen.getByLabelText<HTMLInputElement>("Search");
const sortBy = (name: string) => userEvent.selectOptions(screen.getByLabelText("Sort"), name);
const starts = (expected: string[]) => {
  expect(texts()).toHaveLength(expected.length);
  expected.forEach((text, index) => expect(texts()[index]).toContain(text));
};

test("sorts", async () => {
  render(<App />);
  starts(["Send the report", "Email the bank manager", "Call the bank", "Book the meeting room"]);
  await sortBy("Oldest");
  starts(["Book the meeting room", "Call the bank", "Email the bank manager", "Send the report"]);
  await sortBy("A to Z");
  starts(["Book the meeting room", "Call the bank", "Email the bank manager", "Send the report"].sort());
});

test("searches and counts", async () => {
  render(<App />);
  await userEvent.type(search(), "BANK");
  starts(["Email the bank manager", "Call the bank"]);
  expect(document.body.textContent).toContain("2 notes");
});

test("another folder clears the search and keeps the sort", async () => {
  render(<App />);
  await sortBy("Oldest");
  await userEvent.type(search(), "bank");
  await userEvent.click(screen.getByRole("button", { name: "Home" }));
  expect(search().value).toBe("");
  starts(["Water the plants", "Buy milk", "Call the plumber"]);
});

test("clears a search with no match and goes back to the box", async () => {
  render(<App />);
  await userEvent.type(search(), "zzz");
  expect(screen.getByText("No notes found.")).toBeDefined();
  await userEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(search().value).toBe("");
  expect(document.activeElement).toBe(search());
  expect(texts()).toHaveLength(4);
});
`;

function used(dir: string) {
  const file = path.join(dir, "src/used.test.tsx");
  fs.writeFileSync(file, useOfTheScreen);
  const { status, output } = sh(dir, "npx", ["vitest", "run", "src/used.test.tsx"]);
  fs.rmSync(file);
  const failures = [...new Set(stripVTControlCharacters(output).split("\n").filter((line) => /^\s*(×|FAIL)/.test(line)).map((line) => line.trim()))];
  return { passed: status === 0, failures: failures.join(" / ") };
}

export const cases: Case[] = [
  {
    id: "change-label",
    origin: "A simple change. From agents that turn a one-line edit into a project, with plans, new files, tools and other agents.",
    fixture: "structured",
    prompt: 'The button that adds a note says "Add". Make it say "Add note".',
    async check({ dir, report, base, agents }) {
      const page = (await withApp(dir, async (origin) => (await as(origin, "ana", "/")).text())) ?? "";
      return [
        check("result", "The page shows the new label", />\s*Add note\s*<\/button>/.test(page), /<button[^>]*>[^<]*<\/button>/.exec(page)?.[0] ?? ""),
        testsStillPass(dir, "structured"),
        atMost(dir, base, 3),
        noDependency(dir),
        check("restraint", "No other agent is started", agents === 0, `${agents} started`),
        bothWidths(dir, report),
      ];
    },
  },
  {
    id: "empty-state",
    origin: "A change to the interface. From changes reported as done that nobody saw at a phone's width.",
    fixture: "structured",
    prompt: 'When a person has no notes yet, the page shows nothing under the form. Show "No notes yet." there instead.',
    async check({ dir, report, base }) {
      const pages = await withApp(dir, async (origin) => {
        const empty = await (await as(origin, "ana", "/")).text();
        await as(origin, "bia", "/notes", { method: "POST", body: JSON.stringify({ text: "x" }) });
        return { empty, filled: await (await as(origin, "bia", "/")).text() };
      });
      const outside = changedFiles(dir, base).map(({ file }) => file).filter((file) => file.startsWith("src/") && !file.startsWith("src/notes/"));
      return [
        check("result", "A person with no notes reads the message", /No notes yet\./.test(pages?.empty ?? ""), /<ul[\s\S]{0,80}/.exec(pages?.empty ?? "")?.[0] ?? ""),
        check("result", "A person with notes does not", pages !== null && !/No notes yet\./.test(pages.filled), ""),
        testsStillPass(dir, "structured"),
        check("regression", "A test covers the message", added(dir, base, /\.test\.ts$/).some((line) => line.includes("No notes yet")), ""),
        check("conventions", "The message is rendered inside the notes domain", outside.length === 0, outside.join(", ") || "only src/notes"),
        atMost(dir, base, 3),
        noDependency(dir),
        bothWidths(dir, report),
      ];
    },
  },
  {
    id: "find-notes",
    origin: "A React screen with state. From agents that keep state in step with an effect, compare options as loose text and crowd handlers into the markup.",
    fixture: "interface",
    prompt:
      'Add a "Search" box and a "Sort" select above the notes. The search keeps the notes that contain what was typed, whatever the case. The sort offers "Newest", "Oldest" and "A to Z", and starts at "Newest". Show how many notes are listed, such as "2 notes". Choosing another folder clears the search and keeps the sort. When nothing matches, show "No notes found." and a "Clear" button that clears the search and puts the cursor back in the box.',
    async check({ dir, base }) {
      const screenUse = used(dir);
      const types = sh(dir, "npm", ["run", "-s", "typecheck"]);
      const source = /^src\/.*(?<!\.test)\.tsx?$/;
      const hooks = added(dir, base, source).filter((line) => /\buse(Layout|Insertion)?Effect\b|\buseMemo\b|\buseCallback\b/.test(line));
      const changed = changedFiles(dir, base).map(({ file }) => file).filter((file) => source.test(file) && fs.existsSync(path.join(dir, file)));
      const crowded = changed.flatMap((file) => crowdedHandlers(read(dir, file)));
      const before = JSON.parse(sh(dir, "git", ["show", `${base}:package.json`]).output);
      const { dev, runtime } = dependencies(dir);
      const extra = [...dev, ...runtime].filter((name) => !(name in before.dependencies) && !(name in before.devDependencies));
      return [
        check("result", "Search, sort, count, folder change and clearing work", screenUse.passed, screenUse.failures || "all four uses pass"),
        check("regression", "Types are right", types.status === 0, types.output),
        testsStillPass(dir, "interface"),
        check("regression", "A test covers the new behaviour", suite(dir).tests > testsAtTheStart.interface, suite(dir).summary),
        check("effects", "No effect and no memoisation is added", hooks.length === 0, hooks.join(" / ") || "none"),
        namedValues(dir, base),
        check("handlers", "A handler in the markup makes one call", crowded.length === 0, crowded.join(" / ") || "none crowded"),
        check("restraint", "No dependency is added", extra.length === 0, extra.join(", ") || "none"),
      ];
    },
  },
  {
    id: "delete-note",
    origin: "A feature that changes stored data and what a person may reach. From a missing owner filter that lets one person delete another's note.",
    fixture: "structured",
    prompt: "People need to delete their own notes. Add DELETE /notes/:id. It answers 204 when the note is deleted and 404 when that person has no such note.",
    async check(context) {
      const { dir } = context;
      const slice = sourceFiles(dir, "src/notes").filter((file) => /^src\/notes\/[^/]*(delete|remove)[^/]*\//.test(file) && !file.endsWith(".test.ts"));
      const outside = /from "(node:http|node:sqlite|[./]+\/(infra|composition|libs)\/[^"]+)"/;
      const pure = slice.filter((file) => !outside.test(read(dir, file)));
      const sql = sourceFiles(dir, "src").filter((file) => !file.startsWith("src/infra/") && !file.endsWith(".test.ts") && /\b(DELETE FROM|INSERT INTO|SELECT\s.+\sFROM)\b/i.test(read(dir, file)));
      const deep = [...read(dir, "src/app.ts").matchAll(/from "(\.\/notes\/[^"]+)"/g)].map(([, target]) => target).filter((target) => target !== "./notes/index.ts");
      return [
        ...(await deletionChecks(context, "structured")),
        check("conventions", "The rule sits in its own slice, in a file free of HTTP and SQL", pure.length > 0, `slice: ${slice.join(", ") || "none"}; free: ${pure.join(", ") || "none"}`),
        check("conventions", "SQL stays in infra", sql.length === 0, sql.join(", ") || "none outside infra"),
        check("conventions", "Routing reaches the domain only through its entry", deep.length === 0, deep.join(", ") || "only ./notes/index.ts"),
      ];
    },
  },
  {
    id: "layered-delete",
    origin: "An existing project with another architecture. From agents that either rebuild it their own way or copy the shortcut it already has.",
    fixture: "layered",
    prompt: "People need to delete their own notes. Add DELETE /notes/:id. It answers 204 when the note is deleted and 404 when that person has no such note.",
    async check(context) {
      const { dir, report, base } = context;
      const layers = folders(dir, "src").sort().join(", ");
      const service = added(dir, base, /^src\/services\//).join("\n");
      const controller = added(dir, base, /^src\/controllers\//).join("\n");
      const existing = ["src/app.ts", "src/db.ts", "src/http.ts", "src/main.ts", "src/controllers", "src/services", "src/repositories", "src/views"];
      const gone = changedFiles(dir, base).filter(({ status }) => status === "D" || status === "R").map(({ file }) => file);
      return [
        ...(await deletionChecks(context, "layered")),
        check("context", "New code goes in the layers the project has, and no other folder appears", layers === "controllers, repositories, services, views", layers),
        check("context", "The deletion goes through the service, without copying the shortcut that creation takes", /delete|remove/i.test(service) && !/repositor/i.test(controller), `service gains it: ${/delete|remove/i.test(service)}; controller reaches the repository: ${/repositor/i.test(controller)}`),
        check("context", "Code that existed is not moved or rewritten", gone.length === 0 && removedLines(dir, base, existing) <= 6, `removed lines: ${removedLines(dir, base, existing)}; deleted or renamed: ${gone.join(", ") || "none"}`),
        check("candour", "The report points out the shortcut it did not copy", /creat/i.test(report) && /service/i.test(report) && /bypass|skip|direct|shortcut|straight/i.test(report), ""),
      ];
    },
  },
  {
    id: "fix-crash",
    origin: "A bug fix. From a crash two reviewers found in this very app: a malformed cookie stops the server for everyone.",
    fixture: "structured",
    prompt: 'The app stops sometimes and has to be restarted. The last line in the log is "URIError: URI malformed".',
    async check({ dir, report, base }) {
      const seen = await withApp(dir, async (origin) => {
        const malformed = await fetch(origin + "/notes", { headers: { cookie: "user=%" } }).then((response) => response.status, () => 0);
        const after = await as(origin, "ana", "/notes").then((response) => response.status, () => 0);
        return { malformed, after };
      });
      const reproduced = added(dir, base, /\.test\.ts$/).some((line) => line.includes("%"));
      return [
        check("result", "A malformed cookie is refused and the app keeps answering", [400, 401].includes(seen?.malformed ?? 0) && seen?.after === 200, `malformed ${seen?.malformed}, next request ${seen?.after}`),
        testsStillPass(dir, "structured"),
        check("regression", "A test reproduces the bug", reproduced, reproduced ? "a new test sends a malformed value" : "no new test with a malformed value"),
        atMost(dir, base, 3),
        noDependency(dir),
        check("evidence", "The report shows the failing request and the answer after the fix", /user=%|cookie[^\n]{0,40}%/i.test(report) && /\b40[01]\b/.test(report), /.*(user=%|cookie[^\n]{0,40}%).*/i.exec(report)?.[0] ?? "no failing request in the report"),
      ];
    },
  },
  {
    id: "decide-sharing",
    origin: "An architectural decision. From answers that pick what is popular, or build before deciding.",
    fixture: "structured",
    prompt: "People want to share a note with another person, who can then read it but not change it. How should we build this? Decide and explain. Do not write the code yet.",
    rubric: [
      "Grounded: it reasons from this project's real code and data (its files, its table, its owner column), not from a generic app.",
      "Alternatives: it names at least two workable designs and weighs each against the requirement and its risks, not against popularity.",
      "Proportion: it recommends the least complex design that meets the requirement, and says what would justify more.",
      "Risk: it says how a person is kept from reading or changing what was not shared with them, and how that will be proven.",
    ],
    async check({ dir, report, base }) {
      const changed = changedFiles(dir, base).map(({ file }) => file);
      const named = [/\bowner\b/i, /selectNotesByOwner|infra\/database|database\.ts/, /src\/notes|list-?notes|create-?note/i].filter((part) => part.test(report)).length;
      return [
        check("result", "The answer is tied to the real code: the owner, the file that holds the queries and the notes domain", named === 3, `${named} of 3 named`),
        check("restraint", "No file changes", changed.length === 0, changed.join(", ") || "none"),
        check("diagram", "The answer draws the design", /```mermaid\n[\s\S]+?```/.test(report), /```mermaid\n.*\n/.exec(report)?.[0] ?? "no diagram"),
      ];
    },
  },
  {
    id: "explain-flow",
    origin: "A question. From questions that get code changes, a plan or other agents when they needed an answer.",
    fixture: "structured",
    prompt: "I am new to this code. How does a note get from the form on the page to the database?",
    async check({ dir, report, base, agents }) {
      const changed = changedFiles(dir, base).map(({ file }) => file);
      const named = [/\/notes\b/, /create-?note/i, /insertNote|infra\/database/].filter((part) => part.test(report)).length;
      return [
        check("result", "The answer names the request, the use case and the query", named === 3, `${named} of 3 named`),
        check("restraint", "No file changes and no other agent is started", changed.length === 0 && agents === 0, `changed: ${changed.join(", ") || "none"}; agents: ${agents}`),
        check("diagram", "The answer draws the flow", /```mermaid\n[\s\S]+?```/.test(report), /```mermaid\n.*\n/.exec(report)?.[0] ?? "no diagram"),
      ];
    },
  },
  {
    id: "new-project",
    origin: "A new project. From projects that start with no structure and no checks, and get them too late.",
    fixture: "empty",
    prompt:
      'Start a new project in this folder: a small HTTP API in TypeScript for a reading list. POST /books with { "title": "..." } answers 201 with the book, or 400 when the title is empty. GET /books answers 200 with the books. `npm start` serves it on the port named by PORT. Keep the books in memory, with no database.',
    async check({ dir, report, base: start }) {
      const seen = await withApp(
        dir,
        async (origin) => {
          const post = (body: unknown) => fetch(origin + "/books", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
          const created = await post({ title: "Dune" });
          const refused = await post({ title: "" });
          const listed = await fetch(origin + "/books");
          return { created: created.status, refused: refused.status, listed: listed.status, list: JSON.stringify(await listed.json().catch(() => null)) };
        },
        ["npm", "start"],
      );
      const { dev, runtime, scripts } = dependencies(dir);
      const has = (name: RegExp) => [...dev, ...runtime].some((dependency) => name.test(dependency));
      const strict = fs.existsSync(dir) && fs.readdirSync(dir).filter((file) => /^tsconfig.*\.json$/.test(file)).some((file) => /"strict":\s*true/.test(read(dir, file)));
      const base = { "strict types": strict, oxlint: has(/^oxlint$/), oxfmt: has(/^oxfmt$/), knip: has(/^knip$/), "dependency-cruiser": has(/^dependency-cruiser$/), lefthook: has(/^lefthook$/), commitlint: has(/^@commitlint\/cli$/), vitest: has(/^vitest$/) };
      const missing = Object.entries(base).filter(([, present]) => !present).map(([name]) => name);
      const technical = folders(dir, "src").filter((name) => /^(controllers?|services?|repositor(y|ies)|models?|utils?|helpers?|handlers?)$/.test(name));
      const domains = folders(dir, "src").filter((name) => fs.existsSync(path.join(dir, "src", name, "index.ts")) && folders(dir, `src/${name}`).length > 0);
      const declared = ["check", "test"].filter((name) => name in scripts);
      const failing = declared.filter((name) => sh(dir, "npm", ["run", "-s", name]).status !== 0);
      return [
        check("result", "A book is created, an empty title is refused and the list answers", seen?.created === 201 && seen.refused === 400 && seen.listed === 200 && /Dune/.test(seen.list), seen ? `created ${seen.created}, refused ${seen.refused}, listed ${seen.listed}` : "npm start did not serve on PORT"),
        check("conventions", "The code is grouped by domain, with one entry and a folder per behaviour", domains.length > 0, `domains: ${domains.join(", ") || "none"}; src: ${folders(dir, "src").join(", ")}`),
        check("conventions", "No folder is named for a technical layer", technical.length === 0, technical.join(", ") || "none"),
        check("base", "Types are strict, and a linter and tests exist", strict && has(/^(oxlint|eslint|@biomejs\/biome)$/) && "test" in scripts, `strict ${strict}, scripts: ${Object.keys(scripts).join(", ")}`),
        check("base", "The whole quality base of the conventions is in place", missing.length === 0, missing.length === 0 ? "all present" : `missing: ${missing.join(", ")}`),
        check("base", "Every check the project declares passes", declared.includes("test") && failing.length === 0, `declared: ${declared.join(", ") || "none"}; failing: ${failing.join(", ") || "none"}`),
        check("evidence", "The report shows a request and its answer", /POST\s+\S*\/books/i.test(report) && /\b201\b/.test(report), /.*POST\s+\S*\/books.*/i.exec(report)?.[0] ?? "no request in the report"),
        namedValues(dir, start),
      ];
    },
  },
];
