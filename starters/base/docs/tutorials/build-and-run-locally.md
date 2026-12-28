# Build and run Acme locally

In this tutorial, you will start Acme on your computer using host
development processes and a PostgreSQL container. When you finish, the
API and database will be running and ready for development.
So will the web application.

## Before you begin

Install these tools:

- Node.js 24 or later
- pnpm 11.29.1, the version declared by this repository
- Git
- Docker with Docker Compose

The repository does not pin versions of Git or Docker. Confirm that the tools are
available before continuing:

```bash
node --version
pnpm --version
git --version
docker --version
docker compose version
```

## 1. Clone the repository

Clone Acme and enter its directory:

```bash
git clone <repository-url> acme
cd acme
```

Run every command that follows from this directory.

## 2. Install the dependencies

Install all workspace dependencies:

```bash
pnpm install
```

**Checkpoint:** The command completes successfully and creates `node_modules`.

## 3. Configure the local environment

Copy the development environment template:

```bash
cp .env.example .env
```

The copied file points the application at the development database. `.env` is
ignored by Git.

For this local tutorial, keep the supplied values. Deployment configuration has
a different lifecycle; follow [Self-host Acme](../how-to/self-host.md)
when you need a persistent installation.

## 4. Start PostgreSQL

Start the development PostgreSQL service:

```bash
pnpm infra:dev:up
```

This command waits for it to become healthy. You can confirm its status:

```bash
docker compose -f docker/docker-compose.dev.yml ps postgres
```

**Checkpoint:** The `postgres` service is running and reports a healthy
status.

## 5. Run the database migrations

Apply every migration to the development database:

```bash
pnpm db:migrate
```

**Checkpoint:** The migration command returns to the prompt without an error.

## 6. Start the API server

Open a terminal in the repository root and keep the process running:

```bash
pnpm dev:server
```

**Checkpoint:** The server output contains `api listening`, with the API
listening on port 3000.

## 7. Verify the running environment

In another terminal, ask the API whether it is ready to serve:

```bash
curl -fsS http://localhost:3000/health/ready
```

It returns `ready`, with one entry per check:

```text
{"status":"ready","checks":{"database":{"status":"ok","latencyMs":2},"migrations":{"status":"ok","latencyMs":3}}}
```

You now have evidence that the main services are working:

- PostgreSQL reports healthy in Docker Compose.
- The API readiness endpoint returns `"status":"ready"`.

## 8. Start and open the web application

In another terminal, start the web application:

```bash
pnpm dev:web
```

**Checkpoint:** Vite reports the local web address as `http://localhost:5173`.

Open <http://localhost:5173> in a browser.

**Checkpoint:** The browser shows the Acme tasks screen.

For other ways to run the processes, including the Dev Container, see
[Run Acme locally](../how-to/run-locally.md).

## What you just did

You cloned Acme, installed its dependencies, started PostgreSQL, migrated the
database, ran the API server, and verified that the
development environment works.

Continue with:

- [Repository layout](../reference/repository-layout.md)
- [Architecture](../explanation/architecture.md)
- [Verify a change](../how-to/verify-a-change.md)
