# TanStack Start

What TanStack Start changes in [a React app](react.md). The rest is the same.

| Convention | Place |
| --- | --- |
| Routes | `src/routes/`, file-based. A route file validates the URL with the domain's schema and renders the domain's screen. |
| Document and providers | `src/routes/__root.tsx` and `src/router.tsx` |
| A layout several routes share | A pathless layout route, such as `src/routes/_app.tsx` |
| Work a route exists to do | Starts in the route's `loader`, not in an effect inside the screen. Work the screen reports on must not fail the navigation, so the loader prefetches it. A loader also runs on the server, so what needs a browser API goes through the framework's client-only function. |
| A signed-in area | One layout route whose guard returns a defined state for every case. A redirect target accepts only a path on the same site. |
| Rendering mode | Single-page application, set by one flag of the Start plugin in `vite.config.ts`. Server rendering later is that flag, not a rewrite. |
| API in development | The Vite dev server proxies `/api` onto the API, so the browser talks to one origin |
| Generated route tree | `src/routeTree.gen.ts`. It is not committed, it is an output of the build task, and the unused-code check treats route files as entry points. |

## Official guidance

Skills inside the installed packages: `node_modules/@tanstack/react-router/skills/` and `node_modules/@tanstack/react-start/skills/`. Otherwise <https://tanstack.com/llms.txt>.
