---
name: code-review
description: A read-only review of a branch, a diff, a pull request, a commit or work in progress against a project's conventions, covering correctness, regressions, boundary drift, data loss, user isolation, comments and tests that cannot fail. It is a composed procedure that names the review skills that go deeper, and works without them. Use when asked to review code, or before merging a change that crossed a boundary.
---

# Review a change

Read the root `AGENTS.md` and the nearest one, when they exist, and the live code around every changed seam. This procedure reports findings. It does not modify files, stage, approve or post comments unless the user asks for that separately.

## Steps

1. Establish the intent from the request and from any linked issue or design.
2. Establish the scope from the given base. For work in progress, include staged, unstaged and untracked files.
3. Classify each changed behaviour, and go deeper only where it applies:
   - ownership, boundaries or placement: the **architecture-review** skill
   - origins, secrets, authorisation or outbound requests: the **security-review** skill
   - a new or changed component: the **ui-before-you-build** skill
4. Trace input, effects, persistence and observable output. A green suite supports the trace. It does not replace it.
5. Apply the lenses that are relevant:
   - success, refusal, empty, retry and partial failure
   - malformed or absent data, and a transport contract that stays consistent
   - uniqueness, cascades and writes that must happen together
   - every read and write scoped to the user it belongs to
   - a stored value and a derived one that follow the same rule
   - a value converted in one place, validated where it crosses an untrusted edge
   - thin composition, dependencies pointing one way, and the framework's own mechanism used instead of a local one
   - tests whose expected result could disagree with the implementation
6. Report only what someone can act on. Leave out style preferences, general clean-code advice, speculative abstractions and redesigns nobody asked for.

## Comments in the diff

Look at every comment added or substantially changed. The only accepted form is one line above the code that starts with `Why:`, in the language's own comment syntax, whose reason comes from outside the code: a correctness constraint, a limitation of a library or a platform, or a business invariant. Flag a comment that narrates the code, repeats a type or a name, duplicates a document or runs over one line, and recommend deleting it, not rewording it. Where the project has its own comment rule, that rule wins. Do not touch comments the change did not touch.

## Report

Order findings by severity. If there are none, say so, and state what you could not verify.

```text
[P1|P2|P3] the finding in one line
location: path:line
impact: the observable failure or the broken invariant
evidence: the traced contradiction, or the missing independent check
direction: the smallest credible correction, not implemented
```
