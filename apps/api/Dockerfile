FROM node:24-alpine

ENV PNPM_HOME="/pnpm"
ENV PATH="$PNPM_HOME:$PATH"
RUN corepack enable

WORKDIR /app

COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/api/package.json ./apps/api/
COPY packages/biome-config/package.json ./packages/biome-config/

RUN pnpm install --frozen-lockfile --filter job-app-tracker-api...

COPY apps/api ./apps/api

WORKDIR /app/apps/api
RUN pnpm build

EXPOSE 3000

CMD ["node", "dist/src/main"]
