---
name: project-docs
description: How to write and organise project documentation with Diátaxis, README and AGENTS.md. Use when creating, moving or reviewing documentation, or recording a decision.
---

# Documentation

## Pick the page by the reader's question

| The reader asks | Kind | Contains |
| --- | --- | --- |
| Can you teach me? | Tutorial | A guided path that always works |
| How do I do this? | How-to | Steps towards one goal |
| What exactly is it? | Reference | Complete, dry facts |
| Why is it like this? | Explanation | Reasons, costs and what was rejected |

One kind per page. If a how-to starts explaining, link to an explanation. Create a folder with its first page, not before.

## Beside `docs/`

| File | Answers |
| --- | --- |
| `README.md` | What is this, and how do I run it? |
| `AGENTS.md` | Which rules must I follow to change it? For people and LLMs. |
| `CLAUDE.md` | One line, `@AGENTS.md`, for a tool that does not read the other name |

## Rules

- Write what is true today. Plans belong in issues.
- Each fact has one page. Others link to it.
- Prefer a check over a sentence. If a tool enforces a rule, name the tool.
- Run every command, and follow every how-to, before publishing it.
- Change the page in the same pull request as the code.

## Decisions

A small one goes in the commit body. One that shapes the project goes in `docs/explanation/`: the problem, the choice, its cost and what was rejected.
