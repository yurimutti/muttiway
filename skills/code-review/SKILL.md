---
name: code-review
description: A read-only review of a branch, a diff, a pull request, a commit or work in progress against a project's conventions, covering correctness, regressions, boundary drift, data loss, user isolation, comments and tests that cannot fail. Use when asked to review code, or before merging a change that crossed a boundary.
---

# Review a change

This procedure coordinates the other review skills. Its own lenses are complete without them.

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
   - an effect or a manual synchronisation that a value computed while rendering, the handler of the event that causes it, or a mechanism the platform already has would replace with the same behaviour, and a memoisation with no measured cost and no consumer that needs the stable identity. One that stays shows what it synchronises with or what it saves. One swapped for another kind, or moved into a helper, to pass a check is the same finding. The finding names the simpler form and the behaviour it must keep, such as focus or what the user typed
   - a magic text or number: a status, a kind or an option written as text where it is produced or compared, a set of values with no single constant that holds them all, or a limit, a duration or a separator with no name. What a protocol, the platform or a library defines is not one
   - a type written by hand that the project, a schema or a library already gives, or that follows from one. Not the dependencies a use case declares, nor two shapes with different owners
   - a handler in the markup that does more than one call, or an object built there that converts a domain's values
   - tests whose expected result could disagree with the implementation
6. Report only what someone can act on. Leave out style preferences, general clean-code advice, speculative abstractions and redesigns nobody asked for.

## Comments in the diff

Judge every comment the change adds or substantially changes by the value it brings, never by its form. One stays when it tells the reader something that the code, its names, its types and its tests cannot. Flag one that narrates the code, repeats a type or a name, or duplicates a document, and recommend deleting it, not rewording it. Where a comment explains code that is hard to follow, the finding is the code: recommend making it simpler. Where it records a decision or a long explanation, recommend moving it to the project's documents. A directive that turns a rule off without a reason is a finding where no linter already refuses it. Where the project has its own comment rule, that rule wins. Do not touch comments the change did not touch.

## Report

Order findings by severity. If there are none, say so, and state what you could not verify.

```text
[P1|P2|P3] the finding in one line
location: path:line
impact: the observable failure or the broken invariant
evidence: the traced contradiction, or the missing independent check
direction: the smallest credible correction, not implemented
```
