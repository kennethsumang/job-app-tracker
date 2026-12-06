# Job App Tracker

Track job applications through a Kanban-style pipeline, schedule interviews and keep notes on each application.

This is a pnpm + [Turborepo](https://turborepo.dev) monorepo with a NestJS API and a React (Vite) web app, backed by PostgreSQL.

## What's inside

| Path                                                       | Package name              | What it is                                                                                                                  |
| ---------------------------------------------------------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| [`apps/api`](apps/api)                                     | `job-app-tracker-api`     | NestJS 11 REST API: Drizzle ORM, Better Auth, Nodemailer. See [its README](apps/api/README.md).                             |
| [`apps/web`](apps/web)                                     | `job-app-tracker-react`   | React + Vite front end: MUI, i18next, Playwright. See [its README](apps/web/README.md).                                     |
| [`apps/mobile`](apps/mobile)                               | `job-app-tracker-mobile`  | Expo / React Native mobile app: Expo Router, React Native Paper, Better Auth Expo. See [its README](apps/mobile/README.md). |
| [`packages/ui`](packages/ui)                               | `@repo/ui`                | Shared React components                                                                                                     |
| [`packages/biome-config`](packages/biome-config)           | `@repo/biome-config`      | Shared Biome lint and format config                                                                                         |
| [`packages/eslint-config`](packages/eslint-config)         | `@repo/eslint-config`     | Shared ESLint config                                                                                                        |
| [`packages/typescript-config`](packages/typescript-config) | `@repo/typescript-config` | Shared `tsconfig` bases                                                                                                     |
| [`docker-compose.yaml`](docker-compose.yaml)               |                           | PostgreSQL 17 and Mailpit for local development                                                                             |
| [`scripts/deps.mjs`](scripts/deps.mjs)                     |                           | Interactive dependency manager (`pnpm deps`)                                                                                |

## Prerequisites

- **Node.js 24+**
- **pnpm 11**: run `corepack enable` and the version pinned in `package.json` is used automatically
- **Docker with the Compose plugin**: `docker compose version` must work. With Homebrew and Colima:

  ```sh
  brew install docker docker-compose colima
  mkdir -p ~/.docker/cli-plugins
  ln -sfn "$(brew --prefix)/opt/docker-compose/bin/docker-compose" ~/.docker/cli-plugins/docker-compose
  colima start
  ```

## Getting started

### 1. Install dependencies

```sh
pnpm install
```

### 2. Create the environment files

There are three `.env` files. Each has a `.env.example` next to it. All `.env` files are gitignored.

```sh
cp .env.example .env                    # Docker Compose: database credentials, Mailpit ports
cp apps/api/.env.example apps/api/.env  # API
cp apps/web/.env.example apps/web/.env  # Web app
```

Then edit them:

**`.env` (root):** choose a `DATABASE_PASSWORD`. Docker Compose uses these values to create the database.

**`apps/api/.env`:**

- Build `DATABASE_URL` from the **same** user, password, port and database name as the root `.env`:

  ```
  DATABASE_URL="postgres://job_app_tracker:<DATABASE_PASSWORD>@localhost:5432/job_app_tracker"
  ```

  The user is `job_app_tracker`, not `postgres`.
- Set `BETTER_AUTH_SECRET` to a random value, for example the output of `openssl rand -base64 32`.
- Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` from a Google Cloud Console OAuth 2.0 Web Application client (Authorized Redirect URI: `<BETTER_AUTH_URL>/api/auth/callback/google`, e.g. `http://localhost:3000/api/auth/callback/google`).
- Set `CORS_ORIGIN` and `FRONTEND_URL` to the web app's address, `http://localhost:5173`.
- To capture outgoing email in Mailpit (used for account-deletion confirmation links), set `MAIL_HOST="localhost"`, `MAIL_PORT=1025` and `MAIL_SECURE="false"`.

**`apps/api/.env.test`:** used by the API's end-to-end tests. Create it with the same contents as `apps/api/.env`, but point `DATABASE_URL` at the test database, `job_app_tracker_test`.

**`apps/web/.env`:** the defaults work locally (`VITE_API_URL=http://localhost:3000`).

### 3. Start the database and mail server

```sh
docker compose up -d
```

On first start this creates both `job_app_tracker` and `job_app_tracker_test`.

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
| Mailpit inbox                     | http://localhost:8025      |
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
| `pnpm deps`                     | Add, update or check dependencies interactively. `pnpm deps check` runs only the health check. |

To run one app's script, filter by package name:

```sh
pnpm --filter job-app-tracker-api start:dev
pnpm --filter job-app-tracker-react dev
pnpm exec turbo dev --filter=job-app-tracker-api   # through Turborepo
```

## Linting and formatting

[Biome](https://biomejs.dev) lints and formats every package. The shared rules live in [`packages/biome-config`](packages/biome-config): `base` for all code and `react` for the React packages. Each package's `biome.json` extends one of them and adds its own settings:

| Package       | Extends | Its own settings                                               |
| ------------- | ------- | -------------------------------------------------------------- |
| `apps/api`    | `base`  | 120-character lines, decorator parsing, NestJS rule exceptions |
| `apps/web`    | `react` | 80-character lines, no semicolons                              |
| `apps/mobile` | `react` | 80-character lines, no semicolons                              |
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
pnpm --filter job-app-tracker-api test        # unit tests
pnpm --filter job-app-tracker-api test:e2e    # end-to-end, against job_app_tracker_test

# Web
pnpm --filter job-app-tracker-react test      # unit tests (Jest)
pnpm --filter job-app-tracker-react test:e2e  # browser tests (Playwright)

# Mobile
pnpm --filter job-app-tracker-mobile test     # unit & component tests (Jest + RNTL)
```

The API's end-to-end tests drop and recreate every table in the database named in `apps/api/.env.test`. Never point it at a database you want to keep.

## Troubleshooting

**`unknown shorthand flag: 'd' in -d` from `docker compose up -d`:** the Compose plugin isn't installed. See [Prerequisites](#prerequisites).

**`password authentication failed for user …`:** `DATABASE_URL` in `apps/api/.env` doesn't match the database. Check that:

- the user, password and database name match the root `.env`;
- the volume wasn't created with older credentials. If it was, reset it as described under [Database](#database).

**`relation "users" does not exist`:** migrations haven't been applied. Run `pnpm --filter job-app-tracker-api exec drizzle-kit migrate`.

**Port 5432 already in use:** another Postgres is listening there. With Colima, an `ssh` process on the port is normal: that's how Colima forwards container ports. Set `DATABASE_PORT` in the root `.env` to a free port, and use the same port in `DATABASE_URL`.
