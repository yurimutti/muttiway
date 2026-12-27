# acme

One sentence: what this does, and for whom.

## Run it

Needs Node 24, pnpm and Docker.

```sh
pnpm install
cp .env.example .env
pnpm db:up
pnpm db:migrate
pnpm dev
```

| App | Address |
| --- | --- |
| API | <http://127.0.0.1:4000/health/ready> |
<!-- web -->
| Web (Vite) | <http://localhost:5173> |
<!-- /web -->
<!-- site -->
| Site (Next.js) | <http://localhost:3001> |
<!-- /site -->

To run two of these projects at once, change the database port in `docker/compose.dev.yml` and `.env`. For another API port, set `PORT` and `API_URL` together.

## Check it

`pnpm check` runs types, lint, format, architecture, unused code and tests. Tests need no Docker.

## Learn more

- [Documentation](docs/README.md)
- [Rules for changing the code](AGENTS.md)
