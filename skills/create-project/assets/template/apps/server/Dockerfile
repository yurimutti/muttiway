# Build from the repository root: docker build -f apps/server/Dockerfile .
FROM node:24-bookworm-slim

RUN corepack enable
WORKDIR /app

COPY .npmrc package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY libs ./libs
COPY apps ./apps
RUN pnpm install --frozen-lockfile --prod --ignore-scripts --filter "@acme/server..." \
    --store-dir /tmp/store && rm -rf /tmp/store

ENV NODE_ENV=production HOST=0.0.0.0 PORT=3000
EXPOSE 3000
USER node
CMD ["node", "apps/server/src/main.ts"]
