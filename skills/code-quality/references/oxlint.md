# Oxlint

How the lint assets compose. The policy is in the [code quality conventions](../SKILL.md). The assets hold it, so nothing here is written from memory into a project.

| The code | Configuration |
| --- | --- |
| Any TypeScript, such as a server or a library | `oxlint/base.json.template` |
| React, in any framework and on any platform | The base and `oxlint/react.json.template` |
| A framework with a plugin built into oxlint, such as Next.js | The same, with the plugin's name added to `plugins` |
| A framework with its own file format, such as Svelte | The base for its TypeScript files, and the framework's official checker for the rest |

## Composing

- **Single app:** one `.oxlintrc.json`. It is the base, with the extension's `plugins` appended to the base's list and its `rules` added to the base's rules. Nothing else changes.
- **Monorepo:** the base, unchanged, is the root `.oxlintrc.json`. Each React app has its own `.oxlintrc.json`: the React asset, with `extends` pointing at the root file. oxlint picks the nearest configuration for each file.
- `extends` carries the base's rules, categories, options and overrides. `plugins` is a union: an extension lists only what it adds.
- `files` in an override is relative to the configuration file that declares it.
- An override, or a nested configuration, that sets `no-restricted-imports` replaces the whole option for its files. Where a package restricts its own imports this way, restate the paths of the effect guard beside them, or the guard is gone for those files.

## What the base turns on

- `correctness` and `suspicious` are errors. `perf` warns, and a warning fails the run.
- No `any`, no `@ts-ignore`, and `@ts-expect-error` needs a description. No `todo` or `fixme` comment. No import cycle.
- Four rules need type information: unsafe assignment, unsafe return, unsafe argument and a promise nobody awaits. They run through `oxlint-tsgolint`, which is a development dependency of the base. Without it the run fails. It does not skip the rules.
- A directive that silences nothing is an error. The form is `// oxlint-disable-next-line <rule> -- <reason>`. oxlint does not check that the reason is there: review does.

Each rule the base turns off has its reason:

| Setting | Reason |
| --- | --- |
| `typescript/consistent-return` off | It reports a function that ends in a call that never returns, such as a redirect. The compiler already knows that case |
| The three unsafe rules off in `.js`, `.cjs` and `.mjs` | A plain JavaScript configuration file has no types to judge |
| In tests: unused variables, `await` in a loop and unbound methods off | A test awaits in order and passes a method to an assertion on purpose |
| In tests: the calls of `node:test` allowed to float | Its `test` returns a promise the runner owns |
| `react/react-in-jsx-scope` off | The current JSX transform needs no `React` in scope, and the effect guard refuses that import |

## The effect guard

`no-restricted-imports` refuses `useEffect` and `useLayoutEffect` from `react`, together with the default and namespace imports that would carry them in unseen. React is imported by name, and a type-only import passes. The React reference of the **frontend-architecture** skill says when an effect is the right form.

- An effect that is needed, in a component or in a custom hook, is imported under a directive with its reason:

  ```ts
  // oxlint-disable-next-line no-restricted-imports -- <what the effect synchronises with>
  import { useEffect } from "react";
  ```

- Where a generator writes the namespace import, such as a component copied from a registry, an override turns the rule off for those files only.

## Never to pass

Removing a rule, lowering a severity, adding source files to `ignorePatterns`, a directive with no reason, or a directive wider than the line it excuses.

## Official guidance

| For | Source |
| --- | --- |
| Configuration, nested files and `extends` | <https://oxc.rs/docs/guide/usage/linter/config.html>, <https://oxc.rs/docs/guide/usage/linter/nested-config.html> |
| Rules that need types | <https://oxc.rs/docs/guide/usage/linter/type-aware.html> |
| Every rule | <https://oxc.rs/docs/guide/usage/linter/rules.html> |
| Running it from an agent | <https://oxc.rs/docs/guide/usage/coding-agents.html> |
| Moving from ESLint | Skill `migrate-oxlint`, from [`oxc-project/oxc`](https://github.com/oxc-project/oxc) |
