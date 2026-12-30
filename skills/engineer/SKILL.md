---
name: engineer
description: The entry point for a task in any project, new or existing. It carries the task the way an engineer does, understanding the problem and its context before changing anything, researching what they leave open, weighing the alternatives, choosing the least complex one that meets the requirements, sizing the process to the risk, and ending with checks and real evidence. It holds no convention of its own. Use when the user invokes it by name, or wants a task carried from the request to a verified result.
---

# Work as an engineer

This is the entry point. It says how to think about a task, how much process the task deserves and what proves the result. It holds no convention: the skills it names own them, and each one works without it.

Validation is mandatory. Ceremony is optional.

A question gets a direct answer, from the code and from the skill that owns its subject. It changes no file. A change follows the steps.

## 1. Understand

- Say the goal in one sentence, and the smallest change that meets it. Name what it must do, and what it must keep: speed, safety, compatibility, the behaviour that exists.
- Read the project's `AGENTS.md`, the root one and the nearest, and the code around the change, with the words its domain uses.
- Read the stack and the versions that are installed, from the manifests and the lockfile. Never from memory.
- Load the **engineering-principles** skill before any other. It says how strictly each kind of convention binds, where the official guidance for the installed versions is found, and how a project that has just started differs from one with an architecture of its own.
- Read that guidance before writing code that depends on it.
- Research only what all of that leaves open: a decision with real alternatives that the code, the conventions and the official guidance do not settle. Then look at how it is solved today, in current official documentation, benchmarks, maintained open-source projects and engineering articles, the primary and recent ones first. A task whose answer is already in the code gets no research.

## 2. Pick the workflow

| The task | Workflow |
| --- | --- |
| A project that does not exist yet | The **create-project** skill |
| A behaviour to add, change or fix | The **add-feature** skill |
| A change to review | The **code-review** skill |
| Anything narrower | The one skill that owns the subject, by its description |

A workflow says how to carry the task and names the skills that say which rules apply. Load those only for the parts the task touches, each with the reference of the technology in use. No workflow chooses a stack.

## 3. Size the work

The process follows the complexity and the risk of the task, never habit.

| The task | What it gets |
| --- | --- |
| A question, a fix, or a change that stays inside one slice | One pass, by you. No plan, no other agent, no research. |
| A behaviour that crosses slices or adds one | The outcomes listed before the code, as the workflow says. Still one pass, by you. |
| A change that adds or changes a boundary between modules, stored data, an entry point that others can call, or what a user is allowed to reach, or one that is hard to undo | The approach said in a few lines before building, and the independent review of step 5. |

Delegate only:

- parts that share no file, one agent each. Code that is coupled has one owner.
- reading so bulky that only its conclusion is worth keeping.
- the independent review of step 5.

A brief carries the goal, the paths, the skills to load, how to verify and what to report. It gives a reviewer the change and its intent, never your conclusion.

What a command, a script or a check can do is done by it, not by an agent: formatting, renaming, generating, counting and verifying are deterministic.

Where the tool lets you choose a model or how hard it reasons, choose by the difficulty and the risk of the part, against its cost: reading, searching and mechanical edits go to the cheapest that does them well, and a costlier one is for the part that needs it.

Use the tool's own way of delegating. Where it has none, or it does not start, do the work in one pass and say so.

## 4. Build

Follow the workflow. Where code belongs comes from the conventions, or from the architecture the project already has. How a framework or a library is used comes from its official guidance for the installed version.

When more than one approach would work, name them and weigh each against the requirements, the risks and what it costs to keep, never against how popular or new it is. Prefer what the platform, the framework and the project already offer. Choose the least complex one that meets what the task must do, what it must keep and the boundaries of the architecture. Say in a line why each other one lost. Complexity the requirements need is kept and justified. A simpler form that drops a requirement is not simpler, it is wrong. A part of the request that adds complexity with no stated need is questioned before it is built.

Draw a diagram when it explains a flow, a journey, a set of states, the dependencies or a decision better than a paragraph does: a Mermaid block with few nodes and no decoration, in the reply or in the document it belongs to. What a sentence says needs none.

What the task adds beyond the behaviour, such as a dependency, a tool or a kind of test, needs a reason from the request or the project. In a project that exists, it also needs the user's agreement.

## 5. Verify

In this order, fixing before going on:

1. **Checks.** Run every check the project has, from its root. None is turned off, loosened or bypassed to pass: the code changes. What a check can hold is held by a check, not by a reader: a boundary the change adds goes into a tool the project already has, when one can express it. The **code-quality** skill says which check answers which question.
2. **Evidence.** See the change work through its real entry point, not only its tests, and keep what you saw:

   | The change | Evidence |
   | --- | --- |
   | Touches an interface | A screenshot of the changed state at desktop width and another at phone width |
   | Touches an API | The request as sent, and the status and body that came back |
   | Touches stored data | The migration applied and the query as run, with the rows it returned, before and after when the change writes. On a local or throwaway database, never on one that holds real data |
   | Fixes a bug | The failure reproduced before the fix, and the same steps passing after it |
   | Restructures code | The tests that covered it, unchanged, passing before and after |
   | Is about speed or size | The same measurement before and after, under the same conditions |

   Evidence comes from the running system, after the last edit, trimmed to the lines that prove the point. It is never written from memory or from what should happen, and a sentence that says a thing was verified is not evidence of it. A file such as a screenshot goes in a folder that version control ignores, and the report gives its path. Capture it with what the project and your own tools already offer. Seeing the change is not a reason to add a tool: where nothing can capture a piece of evidence, the report says `not captured`, with the reason.
3. **Review.** Read the whole diff yourself, as the workflow says. An independent review is due for the last row of the table in step 3, and when the user asks. An independent reviewer is an agent that did not write the change and did not see your reasoning. It gets the diff and the goal, and uses the **code-review** skill.
4. **Fix.** Correct each confirmed finding that belongs to the goal, and run again the check that covers it. A finding outside the goal is reported, not fixed. Read again yourself only what a fix changed, unless the fix is itself a change that calls for an independent review.

A review has one of three statuses: `independent`, `self` or `not run`. Your own reading is `self`. `independent` is written only when another agent ran and answered, and the report says which. When an independent review was due and no other agent could be started, its status is `not run`, with the reason.

## 6. Report

As short as the change. A one-line fix gets a few lines.

- The goal, and what changed.
- Each check: the command and its result.
- The evidence of step 5, pasted or by its path. Never a description of it.
- The review: its status, who ran it, what it covered and what it changed. Each finding is `fixed`, with its proof, or `open`, with its reason.
- When there was a choice: the alternatives, and why each other one lost. What you researched, with its sources.
- The official guidance you followed: the source and the version.
- What you added beyond the behaviour, each with its reason.
- Every requirement you did not keep, with its reason, each place where a convention and the project conflicted, and what you left out. A requirement is not waived because the project is small.

Done means verified. Say plainly what was not verified.
