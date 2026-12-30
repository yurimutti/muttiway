---
name: engineering-principles
description: Engineering principles and working rules for any language or framework, including how to build on a library's official skill and documentation instead of restating or replacing them. Use before designing or reviewing a project, when working in a stack that has no convention written for it, or when two good options conflict.
---

# Engineering principles

They hold in any language and framework.

1. **Organise by what changes together.** Group by business module, then by request. Never by technical layer.
2. **Keep decisions pure and effects at the edges.** Business rules do not know HTTP, the framework or the provider.
3. **Pass dependencies explicitly.** Code receives what it needs as arguments. One place wires it.
4. **Give each module a small public surface.** Others use that and nothing deeper.
5. **Give every fact one owner.** This covers types, state, configuration, documentation and the values the code compares: no magic text or number. A closed set of values, such as the statuses of a result or the options of a choice, is one constant that holds every option, and its type is derived from it. A limit, a duration or a separator is a named constant, even when it is used once. Before declaring a type, look for the one that exists, in the project, in the schema or in the library, and use it or derive from it. A new type is for a shape nothing else owns.
6. **Validate where data is not trusted,** then rely on types.
7. **Return expected failures. Throw surprises.** The caller must see every outcome it has to handle.
8. **Start simple.** Use what the platform and the installed libraries already offer, and earn every abstraction with a real need. A project is born ready to grow, not oversized: add a capability when its need is real.
9. **Turn important rules into checks,** and prove that each check can fail.
10. **Test behaviour through a real entry point,** including refusals.
11. **Document by the reader's question,** and only what is true today. Record why, not what. Code speaks through names, types and tests. A comment is a justified exception, neither banned nor a matter of format. Write one only for what the code cannot say: a constraint from outside it, a behaviour a dependency imposes that is not obvious, the contract of a public API in the language's documentation comments, a licence, or a tool directive with its reason. Never one that narrates the code. Code that needs a comment to be understood is made simpler instead, and a decision or a long explanation goes in the project's documents.
12. **Delete** what no longer has a use.
13. **Do with code what code can do.** Scaffolding, configuration and validation are deterministic, so a script or a check does them. Judgement is for requirements, design and adaptation.

## How strictly a convention binds

Know which kind a convention is before applying it.

| Kind | What it is | How it binds |
| --- | --- | --- |
| Requirement | An architectural convention, stated in a skill's `SKILL.md`: how code is grouped and named, what each part owns, and what may depend on what | Always, in any stack and at any size. No choice of technology makes one optional. |
| Preference | A technology or a tool, described in a `references/` file | When the project uses that technology. A reference never chooses it: the user and the project do. |
| Contextual | A capability, such as translation, containers, CI, sign-in, owners or a documentation tree | When the project needs it. The convention then says where it goes. |
| Native | How a framework or a library works | Its official guidance for the installed version decides how its API is used. It never decides how our code is grouped. |

## The structure is the standard

The structure is the same in a proof of concept, an exercise, an MVP and a product, in a monorepo and in a single app, in any framework. Two projects in different stacks are recognisable as built the same way, and each stays idiomatic in its own technology. Proportion applies to how much exists, never to the conventions: one slice or fifty, the same shape.

| Always the same | Varies with the project |
| --- | --- |
| Code organised by business domain and in vertical slices, as the architecture skills define them for a backend and for a frontend | How many slices, and how many files in each |
| The names of folders and files, the `libs/` convention, facades and entry points | The framework and the libraries |
| The boundaries between modules, and what each one owns | The tools that check them |
| Business logic apart from infrastructure and from the framework | How much code, how many dependencies and how much infrastructure |

A single app keeps the same folders inside its source root. None of them is a package, and it needs no monorepo:

```text
src/
  <routing>/     only the files the framework requires there
  libs/          facades and reusable technical capabilities
  ui/            shared presentational components
  <domain>/      the domain's screens and its slices
    index.ts     the domain's only public entry
  infra/         technical code the app owns, such as the database, when it has some
  composition/   what connects the parts, when it needs a folder
```

A business module and the frontend domain of the same vocabulary are then one folder, such as `src/notes/`. `index.ts` is its only public entry. It exports the screens, and what else a route needs to show one, such as a loader, only when it does. The routing folder consumes it, and so may the interface of another domain, as the frontend conventions say. The composition root imports no domain there. It builds each use case's dependencies from infra, and the adapter beside the use case takes them, so the dependencies point one way: from the routing folder to a domain, from a domain to the composition root, and from there to infra. The composition root then never reaches a piece of interface, and no cycle closes. A domain has no second entry file, whatever the framework. Another language keeps the role under its own file name. Inside the domain the slices stay, and server and browser code stay apart as the framework requires. What several of its domains share is a folder named for what it does, as the frontend conventions say.

Composition is a responsibility every app has, and a folder only where it is needed. That folder is `composition/`, in a frontend as in a backend. A backend connects its use cases to infra there. A frontend connects its providers, its router and its clients in the file where the app starts, with the framework's own mechanisms, and moves them to `composition/` only when that file stops being simple. `infra/` exists when the app has infrastructure of its own to hold, with a backend or without one. Neither folder is created ahead of the need, and a frontend gets no structure for injecting dependencies.

Inside a domain, a file is named for its context and for what it is responsible for, so the name says what the file holds: `create-note-form`, `edit-note-screen`, `note-list-error`. The first part names the context and the last part the responsibility. No name, suffix or file is required of a slice beyond what these conventions state: a state such as loading, empty or error becomes a file of its own only when that makes the code clearer. A bare name the framework defines, such as its error or loading file, is used only where the framework reads it, spelled as the framework spells it.

A backend and a frontend share this architecture without being identical inside. The backend conventions define a use case, and the frontend conventions define a domain.

Nothing beyond the structure exists by default. A tool, a kind of test, a capability or an abstraction is there because the request or the project needs it, and each one can say why. The simplest implementation that keeps the structure and follows the official guidance is the right one. More files, and more skills applied, are not a measure of quality.

A requirement you did not keep is reported with its reason. Size is not one.

## Reuse the ecosystem

A library teaches how to use its API. A project's conventions say where, when and under which rules to use it. The conventions complement the ecosystem's standards. They never replace them.

- For how a framework or a library works, the source of truth is its official skill, its version-matched documentation and its native conventions. Look in this order: inside the installed package, in its repository, on its website. [Finding official guidance](references/official-guidance.md) says how.
- When official guidance and a convention disagree about how to call an API, the official guidance wins. When they disagree about where code lives or what may depend on what, the convention wins.
- Do not restate official guidance in a project's documents or skills. Link to it.
- Do not write a wrapper, an abstraction or a tool for a problem the ecosystem already solves well. Use the framework's own generator, router, injection and configuration.
- A skill is a set of instructions an agent will follow. Read one before installing it, and commit it with the project.

## While working

- Ask only what changes the result and what the user has not said.
- Run the checks. Never report one that did not run.
- Say what you left out, and when it would be worth adding.
- Commit, push or publish only when asked.

## In a project that already exists

Two kinds of project already exist, and they are not treated alike.

- **One that has just started,** from a generator, a boilerplate or the statement of an exercise, has no architecture of its own yet. What binds it is its explicit constraints: what its instructions, its owner or the exercise state. Inside them, new code follows the structure above, whole.
- **One with an architecture of its own,** where behaviours are already built in a consistent shape, keeps it, whatever that shape is. New code goes where that architecture puts it, with its names, its tools and its decisions. The principles apply inside it: the rule stays free of the transport and of the provider, dependencies are passed in, every read and write is scoped to its user, and the behaviour is tested through a real entry point. A bad practice the project has is not copied into new code, and is not fixed across the project either: report it and propose the change.

In both, code that already exists is not moved to add a behaviour, and no migration is started unasked. Report each convention a constraint or the project's architecture kept you from applying, and each place where the two conflict.

Use the tools it already has. A new rule goes into a tool that is installed and can express it. A new tool, a new kind of test or other infrastructure is proposed to the user. It is not added to deliver a behaviour.

## When a framework disagrees

**The framework decides the mechanics. The principle decides the grouping.** Use the framework's own routing, rendering, injection and configuration, as its official guidance says, and group by module and request. Do not rebuild another framework inside it.

The framework is the door into a domain, never the owner of its implementation. Its routing folder holds only the files it requires there. Each one renders or calls what a domain exports, or holds what belongs to the app as a whole, such as its layout or a generic error: it holds no rule and no content of a domain. Everything about a behaviour sits in its slice: the business logic, the adapter the framework needs to call it, and the interface. Only the business logic must stay free of the framework: the goal is an architecture and a business logic that can move, not a framework hidden behind abstractions. Changing the framework then rewrites the routing files and the adapters, and leaves the domain where it is.

A domain keeps its one entry in every framework. Server and browser code are kept apart with the framework's own mechanism, as its guidance says, never with a second entry file.
