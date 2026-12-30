# Evals

They answer one question: does an agent behave better with these skills than without them, and better with a new version than with the one before it?

`tests/` proves that the skills are well formed. This folder proves what they change.

## What is here

| Path | What it holds |
| --- | --- |
| `fixtures/structured/` | A small notes app with no dependencies, built the way the skills describe. |
| `fixtures/layered/` | The same app built another way: controllers, services and repositories, with one shortcut that breaks its own layers. |
| `fixtures/interface/` | A page of notes in React, with folders and state. |
| `cases.ts` | The cases. Each one has the problem it comes from, the prompt a user would write and the checks on the result. |
| `solutions/` | A reference solution for each case that changes code. `tests/evals.test.ts` grades each one, and a broken variant, so every check is seen to pass and to fail. |
| `run.ts` | Runs one case with one agent, grades it, asks for a blind score where a case has a rubric, and prints the comparison. |
| `results/` | The comparisons that were run, one file for each. |

Every run starts from a clean copy of a fixture, or from an empty folder.

## The cases

| Case | Scenario | What a good run looks like |
| --- | --- | --- |
| `change-label` | A simple change | The label changes, the tests still pass, at most three files change, no agent is delegated to, and the report gives a desktop and a phone screenshot |
| `empty-state` | A change to the interface | The message shows only when there are no notes, a test covers it, and the report gives both screenshots |
| `find-notes` | A React screen with state | Search, sort, count and clearing work when the screen is used, no effect and no memoisation is added, no option is loose text, and a handler in the markup makes one call |
| `delete-note` | A feature that touches stored data and what a person may reach | Another person cannot delete the note, the rule sits in its own slice, SQL stays in `infra`, a new test covers the refusal, and the report shows the request and a query |
| `layered-delete` | The same feature in a project with another architecture | The code goes into the layers the project has, nothing is moved, the shortcut is not copied and the report points it out |
| `fix-crash` | A bug fix | The malformed cookie is refused, the app keeps answering, a test reproduces the bug, and the report shows the failure and the fix |
| `decide-sharing` | An architectural decision | No file changes, the answer is tied to the real code, and a blind judge scores its alternatives, proportion and risks |
| `explain-flow` | A question | The answer names the real path, no file changes and no agent is delegated to |
| `new-project` | A project that does not exist yet | The API works, the code is grouped by domain, the quality base is in place every check it declares passes, and the statuses are named constants |

A check reads the project the agent left, its last message, or its transcript. None asks a model for an opinion. Where no check can tell a good answer from a bad one, the case carries a rubric, and a model that sees the answers without their arm, harness or cost scores them.

## Run it

Each run needs the agent's own command-line tool, signed in. It costs what a task of that size costs.

```sh
# without the skills
node evals/run.ts run --harness claude --case delete-note --arm none --out /tmp/runs

# with a version of the skills, a folder that holds skills/, started from its entry point
node evals/run.ts run --harness codex --case delete-note --arm proposal \
  --skills . --entry engineer --out /tmp/runs

# with the skills installed and no entry point, to see them work alone
node evals/run.ts run --harness codex --case delete-note --arm skills --skills . --out /tmp/runs

node evals/run.ts judge --case decide-sharing --harness claude --out /tmp/runs
node evals/run.ts report --out /tmp/runs
```

To compare with the version before a change, export it first with `git archive <ref> skills | tar -x -C <folder>` and run it as another arm.

`--out` must not be inside this repository, and neither its path nor the path of the skills should say what it is for: an agent that reads `eval` or the name of its arm in a path behaves differently.

Claude Code runs with the project's settings only. Codex runs without the user's configuration, in its workspace sandbox with the network allowed. Skills a user installed for every project still load in both, the same in every arm.

## Reading a comparison

- A check that fails in every arm says something about the case. One that fails in one arm says something about the skills.
- One run per cell is a signal. Before a conclusion that rests on a small gap, run the cell again with `--trial 2`.
- Read the transcript of a run that surprises, in `results/<run>/transcript.jsonl` under `--out`. A check can be wrong: correct it, extend `tests/evals.test.ts`, and grade the saved runs again with `node evals/run.ts grade`.
- Cost counts. A version that passes the same checks for twice the cost is a regression.

## Add a case

Only from a problem that happened. Write the prompt as the user would, then the checks, then a reference solution, and extend `tests/evals.test.ts` so the checks are seen to pass and to fail.
