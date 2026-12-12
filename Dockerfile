# syntax=docker/dockerfile:1

FROM node:22-bookworm-slim AS base
ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable
WORKDIR /app

# Dependências (inclui devDependencies, necessárias para build e migrations)
FROM base AS deps
COPY package.json pnpm-lock.yaml nuxt.config.ts ./
RUN pnpm install --frozen-lockfile

# Build da aplicação Nuxt
FROM deps AS build
COPY . .
RUN pnpm build

# Imagem usada para aplicar as migrations (drizzle-kit) e o seed inicial
FROM deps AS migrator
COPY . .
CMD ["sh", "-c", "pnpm db:migrate && pnpm db:seed"]

# Imagem final enxuta apenas com o output do Nitro
FROM base AS runtime
ENV NODE_ENV=production
ENV NITRO_HOST=0.0.0.0
ENV NITRO_PORT=3000
COPY --from=build /app/.output ./.output
EXPOSE 3000
CMD ["node", ".output/server/index.mjs"]
