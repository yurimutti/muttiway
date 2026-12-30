# 2026-12-30: named values, handlers and types

The change under test adds three rules to the skills: a closed set of values is one typed constant and no status or option is loose text, a handler in the markup makes one call, and a type that already exists is used or derived instead of written again.

## Why

The rule before this one kept a literal inline when a union typed it. Every project an agent started with the skills carried the statuses of its outcomes as loose text, produced in the use case and compared in the transport. The skills asked for named outcomes and got more loose text than an agent without them.

## What was run

Claude Code with Claude Opus 5.6, the same prompt in every arm, no entry point named. `before` is version 0.4.0 of the skills.

| Case | Check | `none` | `before` | `after` |
| --- | --- | --- | --- | --- |
| `find-notes` | Search, sort, count, folder change and clearing work | 2 of 2 | 2 of 2 | 2 of 2 |
| | No effect and no memoisation is added | 2 of 2 | 2 of 2 | 2 of 2 |
| | A handler in the markup makes one call | 2 of 2 | 2 of 2 | 2 of 2 |
| | No option is loose text | 0 of 2 | 0 of 2 | 2 of 2 |
| | Cost of each run | $0.24, $0.24 | $0.49, $0.42 | $0.47, $0.41 |
| `new-project` | No status is loose text | 1 of 1, it has no statuses | 0 of 1 | 2 of 2 |
| | Every other check | 3 of 7 | 7 of 7 | 7 of 7, 7 of 7 |
| | Cost of each run | $0.18 | $0.71 | $0.74, $0.82 |

The `none` and `before` runs of `new-project` are the ones of [the first comparison](2026-12-30.md), graded again with the new check.

## What the runs show

- Named values are what changed: from no run to every run, in both cases, for no visible extra cost.
- The case was written to tempt an agent into an effect that clears the search when the folder changes, and into a handler that clears and focuses. No arm fell for either, the one without the skills included. It shows no gain from the guard on effects, and no gain from the rule on handlers.

## Tried and not kept

The linter's own rule against magic numbers, as an error. On a real monorepo it reported 141 places. Well over half were protocol status codes, counters that start at zero, or the factors of a constant that already has a name, such as `8 * 1024 * 1024`. Loose text has no ready rule at all. The derived type refuses a misspelt value, and review holds the rest.

## Not shown

- The rule on types has no case. No run measured it.
- Codex was not run.
- One screen of about 140 lines. Effects tend to appear with data loading, timers and browser events, which this case does not have.
