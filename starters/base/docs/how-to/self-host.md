# How to self-host Acme

One machine, Docker Compose, your own Postgres. This guide is the whole
first-run lifecycle.

## The four steps

### 1. Get the code and the compose file

```bash
git clone <repository-url> acme
cd acme
cp .env.example .env
```

### 2. Set the public URL

`ACME_BASE_URL` is where browsers reach the app. Production has no
default — the server refuses to boot without an explicit value.

- Behind TLS: `https://app.example.com`.
- Machine-local or LAN without TLS: `http://localhost:5173` works. Put a
  TLS proxy in front for anything beyond your own machine.

This is the origin the **browser** uses, and CORS compares it exactly — a
request from an origin that is not trusted gets no permission to read the
answer. Two ways to meet that in practice:

- Developing with `pnpm dev`? The browser is on the Vite server
  (`http://localhost:5173`, which proxies `/api` onto the API), so that
  is the base URL — not the API's own port. `127.0.0.1:5173` is a
  _different_ origin from `localhost:5173`; pick one and stay on it.
- A separate web origin in front of the API? List it in
  `ACME_TRUSTED_ORIGINS` (comma-separated). Otherwise only the base
  URL's own origin is trusted.

### 3. First boot

```bash
docker compose --env-file .env -f docker/docker-compose.yml up -d
```

Migrations run as a one-shot release step, then the API starts.

### 4. Verify

```bash
docker compose -f docker/docker-compose.yml ps    # api: (healthy)
curl -fsS http://localhost:3000/health/ready      # {"status":"ready",...}
```

`/health/live` answers `200` while the API process is up. `/health/ready`
answers `200` when Postgres and migrations are ready, `503` otherwise. Point
an orchestrator or uptime monitor at them.

## What refuses to boot, and why

| Condition                          | Behavior                                                                                       |
| ---------------------------------- | ---------------------------------------------------------------------------------------------- |
| Production without `ACME_BASE_URL` | Startup fails — trusted origins for a defaulted localhost would belong to a host nobody is on. |

These rules live in `apps/server/src/env.ts`, with tests beside them.
