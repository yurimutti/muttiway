---
name: open-source-repository
description: What a public repository needs and what to check before making one public, covering community files, the licence decision, secrets in the history and the contribution path, on any host. Its reference covers the GitHub settings. Use when a project starts public or a private project becomes public.
---

# Open-source repository

## Conventions

- The licence is a legal choice. Ask the user. Never pick one.
- A code of conduct needs a person who answers reports. Ask the user who that is.
- Publishing is the user's decision. Prepare it, show what you found, and stop.
- One change per pull request, with evidence proportional to it: a screenshot for interface, a request and its response for an API, proof that a migration applies for the database, before and after for a fix, and `N/A` where nothing is visible. Large work starts as an issue.
- A contribution comes under the project's own licence, inbound the same as outbound. Commits are signed off with `git commit -s`, which asserts the Developer Certificate of Origin. `CONTRIBUTING.md` says both.
- Code from a fork never runs with the repository's secrets.

## Files

| File | Says |
| --- | --- |
| `LICENSE` | The terms, in the official text |
| `CONTRIBUTING.md` | How to set up, what a pull request must contain, and where to start |
| `SECURITY.md` | How to report a vulnerability in private |
| `CODE_OF_CONDUCT.md` | The expected behaviour and who receives reports |
| Issue and discussion templates | What a useful report contains |

## Before making a repository public

1. Search the whole Git history for secrets, personal data and internal names. Deleting a file does not remove it from the history.
2. Replace any secret that was ever committed.
3. Check that every dependency and asset allows this use.
4. Start the project from a clean checkout, using only the README.
5. Turn on private vulnerability reporting, because `SECURITY.md` points to it.
6. Protect the main branch: pull requests only, with the CI jobs required.

## References

- [GitHub](references/github.md): the settings and workflows.
