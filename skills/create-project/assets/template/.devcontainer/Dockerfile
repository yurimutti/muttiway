# Development only. apps/server/Dockerfile builds the production image.
FROM mcr.microsoft.com/devcontainers/javascript-node:24-bookworm

# The image has its own pnpm, which hides the version package.json asks for.
RUN npm uninstall -g pnpm && corepack enable

WORKDIR /workspace
RUN mkdir -p node_modules && chown node:node node_modules
USER node
