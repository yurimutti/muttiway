# @acme/ui

The shared design-system library. It owns theme tokens, shadcn/base-ui
primitives, layout components, and icons; app screens, routes, translated
copy, and product-specific workflows belong in `@acme/web`.

## Dependencies

- Internal: none.
- External runtime: React, Base UI, lucide-react, and Tailwind/shadcn styling
  utilities.

## Usage / Development

Bootstrap from the monorepo root with `pnpm install`.

- Validate from the root: `pnpm typecheck`, `pnpm lint`, `pnpm test`
- Add or update registry components from this library's shadcn setup; do not
  add reusable primitives under `apps/web`.

## Documentation

See [UI module](../../docs/explanation/modules/ui.md).
