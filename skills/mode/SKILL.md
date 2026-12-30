---
name: mode
description: The entry point for a task in any project, new or existing. It frames the goal, reads the stack and the installed versions, picks the workflow and the skills that apply, sizes delegation to the task, and ends with checks, a review and a report that carries evidence. It holds no convention of its own. Use when the user invokes it by name, or wants a task carried from the request to a verified result.
---

# Carry a task to a verified result

This is the entry point. It decides which skills a task needs, who does the work and what proves it. It holds no convention: the skills it names own them, and each one works without it.

A question gets a direct answer, from the skill that owns its subject. A change follows the steps.

## 1. Frame

- Say the goal in one sentence, and the smallest change that meets it.
- Read the project's `AGENTS.md`, the root one and the nearest, and the code around the change. In a project that exists, its explicit constraints win, and inside them new code follows the conventions.
- Read the stack and the versions that are installed, from the manifests and the lockfile. Never from memory.
- Load the **engineering-principles** skill before any other. It says how strictly each kind of convention binds, and where the official guidance for the installed versions is found.
- Read that guidance before writing code that depends on it.

## 2. Pick the workflow

| The task | Workflow |
| --- | --- |
| A project that does not exist yet | The **create-project** skill |
| A behaviour to add, change or fix | The **add-feature** skill |
| A change to review | The **code-review** skill |
| Anything narrower | The one skill that owns the subject, by its description |

A workflow says how to carry the task and names the skills that say which rules apply. Load those only for the parts the task touches, each with the reference of the technology in use. No workflow chooses a stack.

## 3. Size the work

Do the work yourself, in one pass, unless delegating pays. A question, a fix or a change inside one slice needs no plan and no other agent.

Delegate only:

- parts that share no file, one agent each. Code that is coupled has one owner.
- reading so bulky that only its conclusion is worth keeping.
- the independent review of step 5.

A brief carries the goal, the paths, the skills to load, how to verify and what to report. It gives a reviewer the change and its intent, never your conclusion.

Use the tool's own way of delegating. Where it has none, do the work in one pass and say so.

## 4. Build

Follow the workflow. Where code belongs comes from the conventions. How a framework or a library is used comes from its official guidance for the installed version.

Build the simplest implementation that keeps the structure. What the task adds beyond the behaviour, such as a dependency, a tool or a kind of test, needs a reason from the request or the project. In a project that exists, it also needs the user's agreement.

## 5. Verify

In this order, fixing before going on:

1. **Checks.** Run every check the project has, from its root. None is turned off, loosened or bypassed to pass: the code changes. What a check can hold is held by a check, not by a reader: a boundary the change adds goes into a tool the project already has, when one can express it. The **code-quality** skill says which check answers which question.
2. **The behaviour.** See it work through its real entry point, not only its tests, with what the project and your own tools already offer. Seeing it is not a reason to add a tool.
3. **Review.** Read the whole diff yourself, as the workflow says. An independent review is due when the change adds or changes any of these: a boundary between modules, stored data, an entry point that others can call, or what a user is allowed to reach. It is also due when the change is hard to undo, and when the user asks. A fix or a change that stays inside one slice and touches none of them needs none. An independent reviewer is an agent that did not write the change and did not see your reasoning. It gets the diff and the goal, and uses the **code-review** skill.
4. **Fix.** Correct each confirmed finding that belongs to the goal, and run again the check that covers it. A finding outside the goal is reported, not fixed. Read again yourself only what a fix changed, unless the fix is itself a change that calls for an independent review.

A review has one of three statuses: `independent`, `self` or `not run`. Your own reading is `self`. Never report it as independent. When an independent review was due and could not run, its status is `not run`, with the reason.

## 6. Report

- The goal, and what changed.
- Each check: the command and its result.
- How you saw the behaviour work.
- The review: its status, who ran it, what it covered and what it changed. Each finding is `fixed`, with its proof, or `open`, with its reason.
- The official guidance you followed: the source and the version.
- What you added beyond the behaviour, each with its reason.
- Every requirement you did not keep, with its reason, and what you left out. A requirement is not waived because the project is small.

Done means verified. Say plainly what was not verified.
