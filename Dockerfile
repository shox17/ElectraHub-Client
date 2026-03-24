# ElectraHub Next.js FRONTEND (this repo: electrahub-client) — production image (standalone).
# This is NOT the API/backend server; Dockerize your backend in its own repository.
# Build: docker build -t electrahub-client:latest .
# Run:  docker run --rm -p 3000:3000 electrahub-client:latest

FROM node:20-bookworm-slim AS deps
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
	&& rm -rf /var/lib/apt/lists/*
COPY package.json yarn.lock ./
RUN corepack enable && yarn install --frozen-lockfile

FROM node:20-bookworm-slim AS builder
WORKDIR /app
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
	&& rm -rf /var/lib/apt/lists/*
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Inlined into the client bundle at `yarn build` — set via --build-arg or docker-compose
ARG NEXT_PUBLIC_API_URL=https://electrahub.store/graphql
ARG NEXT_PUBLIC_API_GRAPHQL_URL=https://electrahub.store/graphql
ARG NEXT_PUBLIC_SITE_URL=http://localhost:3000
ARG REACT_APP_API_GRAPHQL_URL=https://electrahub.store/graphql
ARG REACT_APP_API_WS=wss://electrahub.store/graphql

ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_GRAPHQL_URL=$NEXT_PUBLIC_API_GRAPHQL_URL
ENV NEXT_PUBLIC_SITE_URL=$NEXT_PUBLIC_SITE_URL
ENV REACT_APP_API_GRAPHQL_URL=$REACT_APP_API_GRAPHQL_URL
ENV REACT_APP_API_WS=$REACT_APP_API_WS
ENV NEXT_TELEMETRY_DISABLED=1

RUN corepack enable && yarn build

FROM node:20-bookworm-slim AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN apt-get update && apt-get install -y --no-install-recommends openssl ca-certificates \
	&& rm -rf /var/lib/apt/lists/* \
	&& groupadd --system --gid 1001 nodejs \
	&& useradd --system --uid 1001 --gid nodejs nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs
EXPOSE 3000
ENV PORT=3000
ENV HOSTNAME=0.0.0.0

CMD ["node", "server.js"]
