import { spawn, spawnSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { parseArgs } from "node:util";
import { cases, changedFiles, type Check } from "./cases.ts";

const judges = {
  claude: (model?: string) => ["claude", "-p", ...(model ? ["--model", model] : []), "--setting-sources", "project", "--strict-mcp-config"],
  codex: (model?: string) => ["codex", "exec", "--skip-git-repo-check", "--ignore-user-config", ...(model ? ["--model", model] : []), "--sandbox", "read-only", "-c", 'approval_policy="never"', "-"],
};

type Result = {
  case: string;
  harness: string;
  arm: string;
  trial: number;
  checks: Check[];
  usd: number | null;
  tokens: number;
  seconds: number;
  turns: number;
  agents: number;
  skills: string[];
  files: number;
  lines: number;
  dir: string;
};

const harnesses = {
  claude: {
    installAs: "claude-code",
    mention: "/",
    command: "claude",
    args: (model?: string) => [
      "-p",
      ...(model ? ["--model", model] : []),
      ...["--setting-sources", "project", "--strict-mcp-config", "--permission-mode", "acceptEdits"],
      ...["--allowedTools", "Bash", "Read", "Edit", "Write", "Glob", "Grep", "Skill", "Agent", "Task", "WebFetch", "WebSearch", "TodoWrite"],
      ...["--output-format", "stream-json", "--verbose"],
    ],
    read(events: Record<string, any>[]) {
      const last = events.findLast((event) => event.type === "result");
      const uses = events.flatMap((event) => (event.type === "assistant" ? event.message.content : [])).filter((part) => part.type === "tool_use");
      const usage = last?.usage ?? {};
      return {
        report: String(last?.result ?? ""),
        usd: last?.total_cost_usd ?? null,
        tokens: (usage.input_tokens ?? 0) + (usage.cache_creation_input_tokens ?? 0) + (usage.cache_read_input_tokens ?? 0) + (usage.output_tokens ?? 0),
        turns: last?.num_turns ?? 0,
        agents: uses.filter((use) => use.name === "Agent" || use.name === "Task").length,
        skills: uses.filter((use) => use.name === "Skill").map((use) => String(use.input.skill)),
      };
    },
  },
  codex: {
    installAs: "codex",
    mention: "$",
    command: "codex",
    args: (model?: string) => [
      "exec",
      "--json",
      ...["--skip-git-repo-check", "--ignore-user-config"],
      ...(model ? ["--model", model] : []),
      ...["--sandbox", "workspace-write", "-c", "sandbox_workspace_write.network_access=true", "-c", 'approval_policy="never"'],
      "-",
    ],
    read(events: Record<string, any>[]) {
      const items = events.filter((event) => event.type === "item.completed").map((event) => event.item);
      const usage = events.filter((event) => event.type === "turn.completed").map((event) => event.usage ?? {});
      const commands = items.filter((item) => item.type === "command_execution").map((item) => String(item.command));
      return {
        report: String(items.findLast((item) => item.type === "agent_message")?.text ?? ""),
        usd: null,
        tokens: usage.reduce((sum, turn) => sum + (turn.input_tokens ?? 0) + (turn.output_tokens ?? 0), 0),
        turns: items.filter((item) => item.type !== "agent_message" && item.type !== "reasoning").length,
        // The stream does not show an agent being started, only the wait for it, with no receiver named.
        agents: items.filter((item) => item.type === "collab_tool_call").length,
        skills: [...new Set(commands.flatMap((command) => [...command.matchAll(/skills\/([a-z-]+)\/SKILL\.md/g)].map(([, name]) => String(name))))],
      };
    },
  },
};

function sh(dir: string, command: string, args: string[]) {
  const result = spawnSync(command, args, { cwd: dir, encoding: "utf8" });
  if (result.status !== 0) throw new Error(`${command} ${args.join(" ")}\n${result.stdout}${result.stderr}`);
  return result.stdout;
}

async function run(options: Record<string, string | undefined>) {
  const harness = harnesses[options["harness"] as keyof typeof harnesses];
  const task = cases.find(({ id }) => id === options["case"]);
  if (!harness || !task || !options["arm"] || !options["out"]) throw new Error("run needs --harness, --case, --arm and --out");

  // The agent must not learn from its path that it is being measured.
  const dir = path.join(options["out"], "work", randomBytes(4).toString("hex"), task.fixture === "empty" ? "reading-list" : "notes");
  if (task.fixture === "empty") fs.mkdirSync(dir, { recursive: true });
  else fs.cpSync(path.join(import.meta.dirname, "fixtures", task.fixture), dir, { recursive: true, filter: (file) => path.basename(file) !== "node_modules" });
  if (task.fixture === "interface") sh(dir, "npm", ["install", "--no-audit", "--no-fund"]);
  if (options["skills"]) sh(dir, "npx", ["--yes", "skills", "add", path.resolve(options["skills"]), "--skill", "*", "-a", harness.installAs, "-y"]);
  sh(dir, "git", ["init", "-q"]);
  sh(dir, "git", ["add", "-A"]);
  sh(dir, "git", ["-c", "user.name=notes", "-c", "user.email=notes@example.invalid", "commit", "-q", "--allow-empty", "-m", "start"]);
  const trial = Number(options["trial"] ?? 1);
  const record = path.join(options["out"], "results", [task.id, options["harness"], options["arm"], trial].join("."));
  fs.mkdirSync(record, { recursive: true });
  const transcript = path.join(record, "transcript.jsonl");

  const started = Date.now();
  await new Promise<void>((resolve) => {
    const agent = spawn(harness.command, harness.args(options["model"]), { cwd: dir, stdio: ["pipe", fs.openSync(transcript, "w"), "ignore"] });
    agent.stdin.end(options["entry"] ? `${harness.mention}${options["entry"]} ${task.prompt}` : task.prompt);
    agent.on("close", () => resolve());
  });
  const seconds = Math.round((Date.now() - started) / 1000);

  // Saved before grading, so a check that throws does not lose where the run happened.
  fs.writeFileSync(path.join(record, "result.json"), JSON.stringify({ case: task.id, harness: options["harness"], arm: options["arm"], trial, seconds, dir }));
  await grade(record, { case: task.id, harness: options["harness"] ?? "", arm: options["arm"], trial, checks: [], usd: null, tokens: 0, turns: 0, agents: 0, skills: [], seconds, files: 0, lines: 0, dir });
}

/** Grades a run, the first time or again after a check was corrected. */
async function grade(record: string, result: Result) {
  const task = cases.find(({ id }) => id === result.case);
  if (!task) throw new Error(`no case ${result.case}`);
  const base = sh(result.dir, "git", ["rev-list", "--max-parents=0", "HEAD"]).trim();
  sh(result.dir, "git", ["add", "-A", "-N"]);
  const stat = spawnSync("git", ["diff", "--shortstat", base, "--", ".", ":(exclude)node_modules", ":(exclude)package-lock.json"], { cwd: result.dir, encoding: "utf8" }).stdout;
  const events = fs
    .readFileSync(path.join(record, "transcript.jsonl"), "utf8")
    .split("\n")
    .flatMap((line) => {
      try {
        return [JSON.parse(line) as Record<string, any>];
      } catch {
        return [];
      }
    });
  const { report, ...measured } = harnesses[result.harness as keyof typeof harnesses].read(events);
  // A run the tool refused, for a usage limit or a lost session, is not a result.
  const refused = events.find((event) => event.type === "turn.failed" || (event.type === "result" && event.is_error));
  if (report === "" || refused) throw new Error(`${path.basename(record)}: the run did not finish. ${JSON.stringify(refused ?? "no answer").slice(0, 200)}`);
  Object.assign(result, measured);
  fs.writeFileSync(path.join(record, "report.md"), report);
  result.checks = await task.check({ dir: result.dir, report, base, agents: result.agents });
  result.files = changedFiles(result.dir, base).length;
  result.lines = Number(/(\d+) insertion/.exec(stat)?.[1] ?? 0);
  fs.writeFileSync(path.join(record, "result.json"), JSON.stringify(result, null, 2));
  console.log(`${path.basename(record)}: ${result.checks.filter(({ passed }) => passed).length}/${result.checks.length} checks, ${result.seconds}s`);
}

function saved(out: string) {
  const folder = path.join(out, "results");
  return fs
    .readdirSync(folder)
    .map((name) => path.join(folder, name))
    .filter((record) => fs.existsSync(path.join(record, "result.json")))
    .map((record) => ({ record, result: JSON.parse(fs.readFileSync(path.join(record, "result.json"), "utf8")) as Result }))
    .filter(({ result }) => fs.existsSync(result.dir));
}

/** Asks a model that sees no arm, harness or cost to score the answers of one case against its rubric. */
function judge(options: Record<string, string | undefined>) {
  const task = cases.find(({ id }) => id === options["case"]);
  const command = judges[options["harness"] as keyof typeof judges];
  if (!task?.rubric || !command || !options["out"]) throw new Error("judge needs --case with a rubric, --harness and --out");

  const answers = saved(options["out"])
    .filter(({ result }) => result.case === task.id && result.checks)
    .map((entry) => ({ ...entry, order: randomBytes(4).readUInt32BE() }))
    .sort((a, b) => a.order - b.order)
    .map((entry, index) => ({ ...entry, label: `answer-${index + 1}` }));
  const prompt = [
    `Several engineers were asked the question below about the same small project. Score each answer from 0 to 2 on every criterion: 0 is absent, 1 is partial, 2 is fully met. Judge the substance. Length, tone and formatting earn nothing.`,
    `Question: ${task.prompt}`,
    `Criteria:\n${task.rubric.map((line, index) => `${index + 1}. ${line}`).join("\n")}`,
    ...answers.map(({ label, record }) => `<${label}>\n${fs.readFileSync(path.join(record, "report.md"), "utf8")}\n</${label}>`),
    `Reply with one JSON object and nothing else: { "<answer label>": [score for criterion 1, ...], ... }`,
  ].join("\n\n");

  const [program = "", ...args] = command(options["model"]);
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), "reading-"));
  const reply = spawnSync(program, args, { cwd, input: prompt, encoding: "utf8", maxBuffer: 1 << 26 }).stdout;
  const scores = JSON.parse(reply.slice(reply.indexOf("{"), reply.lastIndexOf("}") + 1) || "{}") as Record<string, number[]>;
  for (const { label, record } of answers) {
    const file = path.join(record, "judged.json");
    const all = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, "utf8")) : {};
    fs.writeFileSync(file, JSON.stringify({ ...all, [options["harness"] ?? ""]: scores[label] ?? null }, null, 2));
    console.log(`${path.basename(record)}: ${JSON.stringify(scores[label] ?? null)}`);
  }
}

function report(out: string) {
  const results = saved(out).filter(({ result }) => result.checks).map(({ record, result }) => {
    const file = path.join(record, "judged.json");
    const judged = fs.existsSync(file) ? (JSON.parse(fs.readFileSync(file, "utf8")) as Record<string, number[] | null>) : {};
    return { ...result, judged: Object.entries(judged).map(([by, scores]) => `${by} ${scores ? scores.reduce((sum, score) => sum + score, 0) : "?"}/${(scores?.length ?? 0) * 2}`).join(", ") };
  });

  for (const task of cases) {
    const rows = results.filter((result) => result.case === task.id).sort((a, b) => `${a.harness}${a.arm}${a.trial}`.localeCompare(`${b.harness}${b.arm}${b.trial}`));
    if (rows.length === 0) continue;
    const kinds = [...new Set(rows.flatMap((row) => row.checks.map(({ kind }) => kind)))];
    console.log(`\n### ${task.id}\n\n${task.prompt}\n`);
    const judgedColumn = rows.some((row) => row.judged) ? " Blind judges |" : "";
    console.log(`| Harness | Arm | Trial | ${kinds.join(" | ")} |${judgedColumn} Cost | Tokens | Time | Steps | Agents | Files | Lines |`);
    console.log(`| --- | --- | --- | ${kinds.map(() => "---").join(" | ")} |${judgedColumn ? " --- |" : ""} --- | --- | --- | --- | --- | --- | --- |`);
    for (const row of rows) {
      const scores = kinds.map((kind) => {
        const ofKind = row.checks.filter((entry) => entry.kind === kind);
        return ofKind.length === 0 ? "" : `${ofKind.filter(({ passed }) => passed).length}/${ofKind.length}`;
      });
      const cost = row.usd === null ? "n/a" : `$${row.usd.toFixed(2)}`;
      console.log(`| ${row.harness} | ${row.arm} | ${row.trial} | ${scores.join(" | ")} |${judgedColumn ? ` ${row.judged} |` : ""} ${cost} | ${Math.round(row.tokens / 1000)}k | ${row.seconds}s | ${row.turns} | ${row.agents} | ${row.files} | ${row.lines} |`);
    }
    const failed = rows.flatMap((row) => row.checks.filter(({ passed }) => !passed).map((entry) => `- ${row.harness} ${row.arm} ${row.trial}: ${entry.text} (${entry.evidence})`));
    if (failed.length > 0) console.log(`\nFailed:\n\n${failed.join("\n")}`);
  }
}

const { positionals, values } = parseArgs({
  allowPositionals: true,
  options: Object.fromEntries(["harness", "case", "arm", "skills", "entry", "out", "model", "trial"].map((name) => [name, { type: "string" as const }])),
});

if (positionals[0] === "run") await run(values);
else if (positionals[0] === "grade" && values["out"]) for (const { record, result } of saved(values["out"])) await grade(record, result).catch((error: Error) => console.log(error.message));
else if (positionals[0] === "judge") judge(values);
else if (positionals[0] === "report" && values["out"]) report(values["out"]);
else
  console.log(
    [
      "node evals/run.ts run --harness claude|codex --case <id> --arm <label> --out <folder> [--skills <path> --entry <skill>] [--model <name>] [--trial <n>]",
      "node evals/run.ts grade --out <folder>     grade every saved run again, after a check was corrected",
      "node evals/run.ts judge --case <id> --harness claude|codex --out <folder>     blind scores for a case with a rubric",
      "node evals/run.ts report --out <folder>",
    ].join("\n"),
  );
