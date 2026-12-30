# Testing

The runners behind the [test conventions](../SKILL.md#tests). The conventions say what to test and through which seam. This file says which tool runs it and which asset sets it up.

| Question | Tool | Asset, under `assets/` |
| --- | --- | --- |
| Does it behave? Unit and integration | Vitest | `vitest.config.mts.template` |
| Does it work in a browser? | Playwright | `playwright.config.ts.template` |
| What does the network answer in a test? | MSW, only when a test must replace the network | `msw/server.ts.template`, `msw/vitest.setup.ts.template` |

## Vitest

- A test sits beside the behaviour it covers, as `<name>.test.ts`. A rule of the repository itself is a test in the root `tests/`.
- The configuration is a `.mts` file, so it loads as a module whatever the package's type.
- A test that renders a component adds a DOM environment to the configuration, as the Vitest documentation describes. Nothing else is added until a test needs it.
- No coverage threshold, and no flag that accepts a run with no tests.
- Queries and API tests run on a real database engine with the real migrations. An in-memory Postgres, PGlite, is the default for that.

## Playwright

- Browser tests live in `e2e/`, as `<flow>.spec.ts`, and run against the built app. Adapt the command that serves it in the asset. The browser is installed with `npx playwright install chromium`.
- Retries stay at zero. A test that passes on the second try is a failing test.
- A flow that crosses the whole stack uses the real backend, with a database of its own. The network is not intercepted there.
- Playwright ships agents that plan, write and repair tests: `npx playwright init-agents`, with the loop of the coding agent in use. What they produce is reviewed like any other test. A repair that weakens an assertion, widens a locator or adds a wait is refused.

## MSW

MSW is the way to replace the network in a test. It is not part of the base: install it when a test must answer for a service the test cannot run.

- Intercept the request. Never replace `fetch`, an HTTP client, the API client or a hook that calls it.
- A handler lives with the domain or the behaviour whose requests it answers, as `<behaviour>-handlers.ts`, and describes the network when nothing has gone wrong.
- `src/test/server.ts` is the one shared server. It receives every domain's handlers. `vitest.setup.ts` starts it, resets it after each test and stops it, and the Vitest configuration names that file in `setupFiles`.
- A failure, a slow answer or another scenario is `server.use(...)` inside the test that needs it. The reset after each test removes it.
- A request no handler describes fails the test.
- Assert on what the user or the caller observes, not on the request that was made.
- The setup asset uses the API of MSW 3. With another major installed, follow its documentation for the same three calls.

## Official guidance

| For | Source |
| --- | --- |
| Vitest | Skill `vitest`, from [`antfu/skills`](https://github.com/antfu/skills/tree/main/skills/vitest), and <https://vitest.dev/llms.txt> |
| Playwright | <https://playwright.dev/docs/intro> |
| Playwright agents and command line | <https://playwright.dev/docs/test-agents>, <https://playwright.dev/docs/getting-started-cli> |
| MSW: start, philosophy, integrations | <https://mswjs.io/docs/quick-start>, <https://mswjs.io/docs/philosophy>, <https://mswjs.io/guides/integrations/vitest>, <https://mswjs.io/guides/integrations/node>, <https://mswjs.io/guides/integrations/browser> |
| MSW: handlers, overrides, scenarios | <https://mswjs.io/guides/best-practices/structuring-handlers>, <https://mswjs.io/guides/best-practices/network-behavior-overrides>, <https://mswjs.io/guides/best-practices/dynamic-mock-scenarios> |
| MSW: assertions, types, drift | <https://mswjs.io/guides/best-practices/avoid-request-assertions>, <https://mswjs.io/guides/best-practices/typescript>, <https://mswjs.io/guides/recipes/preventing-mock-drift> |
| MSW examples | <https://github.com/mswjs/examples> |
| Testing Library | <https://testing-library.com/docs/> |
