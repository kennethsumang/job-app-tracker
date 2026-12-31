# Job App Tracker

Track job applications through a Kanban-style pipeline, schedule interviews on a calendar, keep notes on each application, manage your applicant profile, build resumes with PDF export, and optionally run AI-powered resume ratings.

This is a pnpm + [Turborepo](https://turborepo.dev) monorepo with a NestJS API, a React (Vite) web app, and a Flutter mobile app, backed by PostgreSQL.

## What's inside

| Path                                                       | Package name              | What it is                                                                                                                                    |
| ---------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| [`apps/api`](apps/api)                                     | `job-app-tracker-api`     | NestJS 11 REST API: Drizzle ORM, Better Auth (Google OAuth), Nodemailer, Swagger/Scalar, OpenAI-compatible AI client. See [its README](apps/api/README.md). |
| [`apps/web`](apps/web)                                     | `job-app-tracker-react`   | React 19 + Vite 8 front end: MUI 9, TanStack Query, React Router 8, Zustand, Lexical, `@react-pdf/renderer`, FullCalendar, i18next, Playwright. See [its README](apps/web/README.md). |
| [`apps/mobile`](apps/mobile)                               | `mobile`                  | Online-first Flutter mobile app (Flutter 3.47+ / Dart 3.14+): Riverpod, Dio, GoRouter, Freezed, Better Auth Google Sign-In. See [its README](apps/mobile/README.md). |
| [`packages/ui`](packages/ui)                               | `@repo/ui`                | Shared React components                                                                                                                       |
| [`packages/biome-config`](packages/biome-config)           | `@repo/biome-config`      | Shared Biome lint and format config                                                                                                           |
| [`packages/eslint-config`](packages/eslint-config)         | `@repo/eslint-config`     | Shared ESLint config                                                                                                                          |
| [`packages/typescript-config`](packages/typescript-config) | `@repo/typescript-config` | Shared `tsconfig` bases                                                                                                                       |
| [`docker-compose.yaml`](docker-compose.yaml)               |                           | PostgreSQL 17, plus optional profiles for Mailpit, `llama.cpp` server, API, and web                                                           |
| [`scripts/init-env.mjs`](scripts/init-env.mjs)             |                           | Interactive development environment initializer (`pnpm env:init`)                                                                             |
| [`scripts/deps.mjs`](scripts/deps.mjs)                     |                           | Interactive dependency manager (`pnpm deps`)                                                                                                  |

## Prerequisites

- **Node.js 24+**
- **pnpm 11**: run `corepack enable` and the version pinned in `package.json` is used automatically
- **Docker with the Compose plugin**: `docker compose version` must work
- **Flutter 3.47+ / Dart 3.14+** *(only required for `apps/mobile`)*

## Getting started

### 1. Install dependencies

```sh
pnpm install
```

### 2. Initialize the environment files

Run the interactive environment initializer from the repository root:

```sh
pnpm env:init
```

The script automatically sets up local development `.env` files (all gitignored):

- Copies missing files from their `.env.example` templates: `.env`, `apps/api/.env`, `apps/api/.env.test`, `apps/web/.env`, and `apps/mobile/.env.dev`.
- Generates random values for `DATABASE_PASSWORD` and `BETTER_AUTH_SECRET`, and keeps `DATABASE_URL` in sync across `.env`, `apps/api/.env`, and `apps/api/.env.test` (pointing the test file at `job_app_tracker_test`).
- Configures `MAIL_*` variables in `apps/api/.env` and `apps/api/.env.test` for local Mailpit (`localhost:1025`).
- Prompts for `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (printing Google Cloud Console setup instructions when empty) and syncs the client ID to `apps/mobile/.env.dev`.
- Never overwrites fields that already have real values, so it is safe to re-run at any time.

> AI features (`AI_SERVICES_ENABLED`) default to `"false"`. To enable AI-powered resume rating, set `AI_SERVICES_ENABLED="true"` in `apps/api/.env` and configure `AI_BASE_URL`, `AI_MODEL_NAME`, and `AI_API_KEY` (pointing at either the local `llama.cpp` Docker profile or an OpenAI-compatible provider).

### 3. Start local services

Start PostgreSQL:

```sh
docker compose up -d
```

On first start this creates both `job_app_tracker` and `job_app_tracker_test`.

Optional services are gated behind Docker Compose profiles and can be combined as needed:

```sh
docker compose --profile mailpit up -d                 # PostgreSQL + Mailpit (local email inbox)
docker compose --profile llama up -d                   # PostgreSQL + llama.cpp (local AI server)
docker compose --profile mailpit --profile llama up -d # PostgreSQL + Mailpit + llama.cpp
```

### 4. Apply database migrations

```sh
pnpm --filter job-app-tracker-api exec drizzle-kit migrate
```

### 5. Run the apps

```sh
pnpm dev
```

This starts the API and the web app together in Turborepo's terminal UI.

| Service                           | URL                        |
| --------------------------------- | -------------------------- |
| Web app                           | http://localhost:5173      |
| API                               | http://localhost:3000/api  |
| API reference (not in production) | http://localhost:3000/docs |
| Mailpit inbox (`--profile mailpit`) | http://localhost:8025    |
| llama.cpp server (`--profile llama`) | http://localhost:8080   |
| PostgreSQL                        | `localhost:5432`           |

The web app's dev server forwards `/api/*` to the API (`VITE_API_URL`), so the browser sees one origin.

## Commands

Run these from the repository root.

| Command                         | What it does                                                                                   |
| ------------------------------- | ---------------------------------------------------------------------------------------------- |
| `pnpm dev`                      | Start every app in watch mode                                                                  |
| `pnpm build`                    | Build every app and package                                                                    |
| `pnpm check`                    | Format, lint and sort imports in every package with Biome, **applying fixes**                  |
| `pnpm check:ci`                 | The same checks without changing files. Fails if anything needs fixing.                        |
| `pnpm lint` / `pnpm lint:check` | Lint only, with or without applying fixes                                                      |
| `pnpm format`                   | Format only                                                                                    |
| `pnpm check-types`              | Type-check the packages that define `check-types` (currently `@repo/ui`)                       |
| `pnpm env:init`                 | Interactively initialize local `.env` files from `.env.example` templates                      |
| `pnpm deps`                     | Add, update or check dependencies interactively. `pnpm deps check` runs only the health check. |
| `pnpm stop`                     | Stop running `job-app-tracker-*` Docker containers                                             |

To run one app's script, filter by package name:

```sh
pnpm --filter job-app-tracker-api start:dev
pnpm --filter job-app-tracker-react dev
pnpm exec turbo dev --filter=job-app-tracker-api   # through Turborepo
```

## Linting and formatting

[Biome](https://biomejs.dev) lints and formats every TypeScript/JavaScript package (the root `biome.json` excludes `apps/mobile`, which uses `dart format` and `flutter analyze`). The shared rules live in [`packages/biome-config`](packages/biome-config): `base` for all code and `react` for the React packages. Each package's `biome.json` extends one of them and adds its own settings:

| Package       | Extends | Its own settings                                               |
| ------------- | ------- | -------------------------------------------------------------- |
| `apps/api`    | `base`  | 120-character lines, decorator parsing, NestJS rule exceptions |
| `apps/web`    | `react` | 80-character lines, no semicolons                              |
| `packages/ui` | `react` |                                                                |

The root `biome.json` covers files outside the packages. Run Biome from the root to check everything at once, or run `pnpm check` inside a package to check only that package.

## Database

The schema lives in [`apps/api/src/db/schema.ts`](apps/api/src/db/schema.ts). Migrations live in [`apps/api/src/db/migrations`](apps/api/src/db/migrations).

```sh
pnpm --filter job-app-tracker-api exec drizzle-kit generate   # create a migration after changing the schema
pnpm --filter job-app-tracker-api exec drizzle-kit migrate    # apply pending migrations
```

Postgres reads the root `.env` **only the first time** the `postgres_data` volume is created. Changing the user or password there later does not change the existing database. To start over with an empty database:

```sh
docker compose down -v   # deletes all local data
docker compose up -d
pnpm --filter job-app-tracker-api exec drizzle-kit migrate
```

## Testing

```sh
# API
pnpm --filter job-app-tracker-api test        # unit tests (Jest)
pnpm --filter job-app-tracker-api test:e2e    # end-to-end, against job_app_tracker_test

# Web
pnpm --filter job-app-tracker-react test      # unit tests (Jest)
pnpm --filter job-app-tracker-react test:e2e  # browser tests (Playwright)

# Mobile (Flutter)
cd apps/mobile && flutter test                # unit & widget tests
cd apps/mobile && flutter analyze             # static analysis
```

The API's end-to-end tests drop and recreate every table in the database named in `apps/api/.env.test`. Never point it at a database you want to keep.

## Troubleshooting

**`password authentication failed for user …`:** `DATABASE_URL` in `apps/api/.env` doesn't match the database. Check that:

- the user, password and database name match the root `.env`;
- the volume wasn't created with older credentials. If it was, reset it as described under [Database](#database).

**`relation "users" does not exist`:** migrations haven't been applied. Run `pnpm --filter job-app-tracker-api exec drizzle-kit migrate`.

**Port 5432 already in use:** another Postgres instance is listening there. Set `DATABASE_PORT` in the root `.env` to a free port, and use the same port in `DATABASE_URL` in `apps/api/.env` and `apps/api/.env.test`.
