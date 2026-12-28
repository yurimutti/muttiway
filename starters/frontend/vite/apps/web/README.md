# @acme/web

The Vite and TanStack Router SPA for Acme. It owns routes, screens, client-side
state, i18n wiring, and API queries; reusable UI primitives and theme tokens
belong in `@acme/ui`, while business rules stay in the backend/domain
packages.

## Dependencies

- Internal: `@acme/ui`, and `@acme/server` for type-only client shape.
- External runtime: React, TanStack Router/Query/Form/Table, Lingui,
  tRPC client, Zustand, Zod.

## Usage / Development

Bootstrap from the monorepo root with `pnpm install`.

- Run locally: `pnpm dev`
- Build: `pnpm build`
- Extract copy after UI text changes: `pnpm --filter @acme/web i18n:extract`
- Validate from the root: `pnpm typecheck`, `pnpm lint`, `pnpm test`

## Documentation

See [Web architecture](../../docs/explanation/apps/web.md).
