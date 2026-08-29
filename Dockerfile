# Unite Solar Franchise Platform
#
# Multi-stage: the build stage keeps devDependencies and the toolchain out of the shipped
# image, so what runs in production contains only the compiled output and runtime deps.

# ── Build ───────────────────────────────────────────────────────────────────
FROM node:22-alpine AS build

WORKDIR /app

# Copy manifests first so a change to source does not invalidate the dependency layer.
COPY package.json package-lock.json* bun.lock* ./

# `npm ci` needs a package-lock.json. This project's lockfile is bun.lock, so install
# without a lockfile when npm's is absent, and keep the build reproducible via the
# committed dependency versions in package.json.
RUN if [ -f package-lock.json ]; then npm ci; else npm install --no-audit --no-fund; fi

COPY . .

# Typecheck and test before producing an image at all: a container that fails its own
# test suite should never reach a registry. SKIP_VERIFY=1 is only for memory-constrained
# hosts after CI (or a local `npm run lint && npm run test`) has already passed.
ARG SKIP_VERIFY=0
ENV NODE_OPTIONS=--max-old-space-size=1536
RUN if [ "$SKIP_VERIFY" = "1" ]; then echo "skipping lint/test (SKIP_VERIFY=1)"; else npm run lint && npm run test; fi
RUN npm run build

# Drop dev dependencies from node_modules before it is copied forward.
RUN npm prune --omit=dev

# ── Runtime ─────────────────────────────────────────────────────────────────
FROM node:22-alpine AS runtime

# dumb-init reaps zombies and forwards SIGTERM, which is what makes the graceful
# shutdown handler in server.ts actually fire under a container runtime.
RUN apk add --no-cache dumb-init

ENV NODE_ENV=production \
    PORT=3000

WORKDIR /app

# Run as the unprivileged user the base image already provides.
COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/dist ./dist
COPY --from=build --chown=node:node /app/package.json ./package.json

USER node

EXPOSE 3000

# Readiness, not liveness: this checks the database is reachable, which is what
# determines whether the instance can serve traffic.
HEALTHCHECK --interval=30s --timeout=5s --start-period=20s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/ready').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

ENTRYPOINT ["dumb-init", "--"]
CMD ["node", "dist/server.cjs"]
