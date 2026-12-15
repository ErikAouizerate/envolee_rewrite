# syntax=docker/dockerfile:1

# ------------------------------------------------------------------ #
# 1. Dépendances
# ------------------------------------------------------------------ #
FROM node:24-slim AS deps
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci

# ------------------------------------------------------------------ #
# 2. Build de l'application (jamais fait sur le VPS de production)
# ------------------------------------------------------------------ #
FROM node:24-slim AS build
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build && npm prune --omit=dev

# ------------------------------------------------------------------ #
# 3. Image finale : uniquement le runtime, sans outillage de build
# ------------------------------------------------------------------ #
FROM node:24-slim AS runtime
WORKDIR /app

ENV NODE_ENV=production \
	PORT=3000 \
	BODY_SIZE_LIMIT=15M

COPY --from=build --chown=node:node /app/node_modules ./node_modules
COPY --from=build --chown=node:node /app/build ./build
COPY --from=build --chown=node:node /app/drizzle ./drizzle
# Photos sources utilisées par build/seed.mjs pour amorcer la médiathèque.
COPY --from=build --chown=node:node /app/brand ./brand
COPY --from=build --chown=node:node /app/package.json ./package.json

RUN mkdir -p /app/data/media && chown -R node:node /app/data

USER node
EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=5s --start-period=25s --retries=3 \
	CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "build"]
