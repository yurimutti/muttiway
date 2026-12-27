---
name: open-source-repository
description: How to prepare and run a public repository, covering community files, contribution path, security and history. Use when a project starts public or a private project becomes public.
---

# Open source

## Files

| File | Source |
| --- | --- |
| `CONTRIBUTING.md`, `SECURITY.md`, issue templates | The `create-project` skill: `--open-source` for a new project, or its `assets/open-source` for an existing one |
| `LICENSE` | **Ask the user.** It is a legal choice. |
| `CODE_OF_CONDUCT.md` | Ask the user, because someone must answer reports |

## Before making a repository public

1. Search the whole Git history for secrets, personal data and internal names. Deleting a file does not remove it from the history.
2. Replace any secret that was ever committed.
3. Check that every dependency and asset allows this use.
4. Start the project from a clean checkout, using only the README.
5. Turn on private vulnerability reporting, because `SECURITY.md` points to it.
6. Protect `main`: pull requests only, with the CI jobs required.

Publishing is the user's decision. Prepare it, show what you found, and stop.

## Contribution path

- One change per pull request, with evidence.
- Large work starts as an issue.
- Pull requests from forks run without secrets. Do not use `pull_request_target` to run their code.
