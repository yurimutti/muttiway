<h1 align="center">Create, list and complete tasks</h1>

<p align="center">
  Acme keeps tasks: it creates one from a title, shows every task newest
  first, and lets a task be completed.
</p>

<p align="center">
  <a href="docs/README.md">Documentation</a> ·
  <a href="docs/how-to/self-host.md">Self-host</a>
</p>

## How it works

```text
Title
  └─→ create a task (refused above the title limit) → Tasks list → complete a task
```

## Quick start

Requires Node.js 24 or later, pnpm via Corepack, and Docker.

```bash
cp .env.example .env

pnpm dev:setup
pnpm dev
```

Open <http://localhost:5173>.

See [Running locally](docs/how-to/run-locally.md)
for the full development setup or [Self-hosting](docs/how-to/self-host.md) for
deployment.

## Documentation

Start with the [documentation index](docs/README.md), or go directly to:

- [Guided first run](docs/tutorials/build-and-run-locally.md)
- [Architecture and repository layout](docs/explanation/architecture.md)
- [Domain reference](docs/README.md#reference) and
  [API design](docs/explanation/apps/api.md)
- [Self-hosting](docs/how-to/self-host.md)
- [Verifying a change](docs/how-to/verify-a-change.md)
