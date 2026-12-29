---
name: architecture-review
description: Reviews or places behaviour for ownership, dependency direction, cohesion, unnecessary abstraction and boundary drift, in any stack. Use before moving code, creating a package or a shared abstraction, changing which layer owns a behaviour, or deciding where a data conversion belongs.
---

# Review architecture and place behaviour

Reconstruct the live behaviour and its invariants before judging its shape. Documents explain intent. The current imports, tests, schema and execution paths decide what exists.

Read the project's nearest `AGENTS.md`, its architecture document and its import rules first, where they exist. They win over this skill.

## Review a boundary

For each candidate, write down:

```text
RESPONSIBILITY  what it owns today
COHESION        whether those responsibilities change together
BOUNDARY        which details cross an ownership line
COMPLEXITY      the concepts a caller must hold at once
ENFORCEMENT     the code, test or schema that protects the decision
VERDICT         keep | simplify | move | split | delete
```

Prefer subtraction. Extract only when the new boundary removes a concept from its caller, or owns a stable mechanism or domain rule. Similar code, a long function, two implementations or visual consistency do not earn an abstraction.

## Place a behaviour

1. Name the request, the user action or the system event that runs it.
2. Keep what changes with it in the use case that owns it, inside the business module that owns its data.
3. A use case never imports another use case's behaviour, in the same module or not. A type from a use case of its own module is fine. It declares the function it needs, and the composition root passes the real one.
4. A stable rule that several use cases of one module share is a pure function at the module's root, with no dependency of its own.
5. Protocol translation stays in the app. A technical mechanism stays in its infrastructure library.
6. In a frontend, group by the user's job. Shared UI and global infrastructure do not become parallel application layers.

If the placement needs a new shared boundary, go back to the review above and prove the boundary first. When no stronger owner exists, the behaviour stays with the request or event that changes it.

## Place a data conversion

A value that changes shape between persistence, application and API is placed by the same rule, applied to shape:

1. One use case converts it: the use case.
2. A persistence mechanism several readers share: the persistence library.
3. A rule about a domain concept: the module that owns the concept.
4. A wire format: the app that owns the transport.

Then answer two questions:

- **Asserted or validated?** A type written on a column or on a query is a compile-time claim. A value that crosses from a provider, or from a column with no constraint behind it, must be validated, and absent must be told from invalid.
- **Is the duplication required?** When an import rule forbids sharing a declaration, the copy stays and a check fails the build when the two drift. Every other copy is duplication to remove.

Do not answer either question with a global mapper layer, a `domain/` folder, or validation of a response that the API contract already types.

## While reviewing

- Do not change behaviour inside a readability refactor. Report a proven bug apart, with the smallest correction and a test that observes it.
- Finish by running the project's import-rule check, when it has one. A structural boundary that no check protects is a finding. A boundary about intent belongs in the nearest `AGENTS.md` and is held by review: a rule that approximates it is also a finding.
