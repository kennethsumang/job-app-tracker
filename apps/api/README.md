# Job App Tracker API

A NestJS REST API for the **Job App Tracker** application — manage job applications through a Kanban-style pipeline, schedule interviews, and handle user authentication.

## Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
  - [Installation](#installation)
  - [Environment Setup](#environment-setup)
  - [Database Setup](#database-setup)
  - [Running the App](#running-the-app)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
  - [API Versioning](#api-versioning)
  - [Response Format](#response-format)
  - [Authentication](#authentication)
  - [Soft Deletes](#soft-deletes)
- [API Documentation](#api-documentation)
- [Features & Endpoints](#features--endpoints)
  - [Auth](#auth)
  - [Users](#users)
  - [Job Applications](#job-applications)
  - [Interviews](#interviews)
  - [Status Changelogs](#status-changelogs)
  - [Settings](#settings)
- [Database](#database)
  - [Schema Overview](#schema-overview)
  - [Application Status Pipeline](#application-status-pipeline)
  - [Migrations](#migrations)
- [Testing](#testing)
- [Linting & Formatting](#linting--formatting)
- [Scripts Reference](#scripts-reference)
- [Environment Variables](#environment-variables)
- [Security](#security)
- [Deployment](#deployment)

---

## Tech Stack

| Layer       | Technology                                                  |
| ----------- | ----------------------------------------------------------- |
| Framework   | NestJS 11 (Express)                                         |
| Language    | TypeScript 5.7                                              |
| Database    | PostgreSQL 17                                               |
| ORM         | Drizzle ORM                                                 |
| Auth        | Better Auth (cookie-based sessions, scrypt)                 |
| Validation  | class-validator + class-transformer (global ValidationPipe) |
| API Docs    | Swagger + Scalar UI at `/docs`                              |
| Mail        | Nodemailer + Handlebars templates                           |
| IDs         | CUID2 (collision-resistant, sortable)                       |
| Testing     | Jest 30 + supertest                                         |
| Lint/Format | Biome 2.6                                                   |

## Prerequisites

- **Node.js** 24+
- **pnpm** 11 (run `corepack enable`)
- **PostgreSQL** 17 (via Docker Compose or local install)

## Getting Started

### Installation

Install from the repository root:

```bash
pnpm install
```

### Environment Setup

1. Copy the example environment file:

```bash
cp .env.example .env
```

2. Edit `.env` with your values. See [Environment Variables](#environment-variables) for a full reference.

> **Note:** `.env` is gitignored and never committed. `.env.example` serves as a template.

### Database Setup

Ensure PostgreSQL is running (use Docker Compose from the repo root):

```bash
# From the monorepo root
docker compose up -d
```

Then apply migrations:

```bash
pnpm exec drizzle-kit migrate
```

To generate new migrations after schema changes:

```bash
pnpm exec drizzle-kit generate
```

### Running the App

```bash
# Development (hot reload)
pnpm start:dev

# Debug mode
pnpm start:debug

# Production
pnpm build
pnpm start:prod
```

The API will be available at `http://localhost:3000`.

---

## Project Structure

```
api/
├── biome.json                  # Biome lint/format config
├── drizzle.config.ts           # Drizzle Kit config
├── nest-cli.json               # NestJS CLI config
├── package.json
├── tsconfig.json               # TypeScript config (nodenext modules)
├── tsconfig.build.json         # Build-specific TS config
├── .env.example                # Environment variable template
├── .env.test                   # Test environment variables
├── src/
│   ├── main.ts                 # Application bootstrap
│   ├── app.module.ts           # Root module
│   ├── app.controller.ts       # Health check / root endpoint
│   ├── app.service.ts
│   ├── auth/                   # Better Auth configuration
│   │   └── better-auth.ts      # betterAuth() instance factory
│   ├── common/                 # Shared infrastructure
│   │   ├── filters/            # Global HTTP exception filter
│   │   ├── interceptors/       # Response wrapping interceptor
│   │   └── timezone-utils.ts
│   ├── config/                 # Environment validation
│   │   └── env.validation.ts
│   ├── db/                     # Database layer
│   │   ├── drizzle.module.ts   # Global DrizzleModule
│   │   ├── drizzle.service.ts  # DrizzleService (DB access)
│   │   ├── schema.ts           # Drizzle schema definitions
│   │   └── migrations/         # SQL migration files
│   ├── features/               # Feature modules (domain-driven)
│   │   ├── job-applications/
│   │   │   ├── job-applications.module.ts
│   │   │   ├── job-applications.controller.ts
│   │   │   ├── job-applications.service.ts
│   │   │   ├── types.ts
│   │   │   ├── dto/
│   │   │   ├── interviews/     # Interview sub-feature
│   │   │   └── status-changelogs/  # Status audit sub-feature
│   │   ├── settings/
│   │   └── users/
│   ├── mail/                   # Email templates (Handlebars)
│   │   └── templates/
│   └── mailer/                 # Mailer module (Nodemailer)
│       └── mailer.module.ts
├── test/                       # Test infrastructure
│   ├── jest-e2e.json           # E2E Jest config
│   ├── setup.ts                # Global test setup (DB creation)
│   ├── teardown.ts             # Global test teardown (DB cleanup)
│   ├── env-setup.ts            # Test env loading
│   ├── helpers/                # Test utilities
│   └── features/               # E2E tests by feature
└── dist/                       # Build output (gitignored)
```

---

## Architecture

### API Versioning

All endpoints require the `X-Api-Version: 1` header. This allows future breaking changes to coexist.

### Response Format

All successful responses are wrapped in a consistent envelope:

```json
{
  "data": { ... },
  "meta": {
    "timestamp": "2026-07-28T12:00:00.000Z"
  }
}
```

This is handled automatically by the global `ResponseInterceptor`. Errors use a global `HttpExceptionFilter` that returns a standardized error format, maps Better Auth `APIError` responses to their HTTP status codes (masking `5xx` messages as `"Internal server error"`), and emits structured, redacted NestJS `Logger` output (`warn` without stack traces for `4xx`; `error` with sanitized stack traces for `5xx`, redacting SQL queries, bound parameters, and PostgreSQL `detail`/`where` fields).

### Authentication

- **JWT-based** with short-lived access tokens (default 15 minutes).
- Tokens are stored in HTTP-only cookies (`jat_access`).
- Refresh tokens are stored in the database and are revocable.
- Routes are protected with `@UseGuards(JwtAuthGuard)`.
- The authenticated user is accessible via `@CurrentUser()` parameter decorator.
- Registration is protected by **Cloudflare Turnstile** (required in production; can be left empty or set to Cloudflare's test key in dev/test).

**Auth flow:**

Authentication is provided by **Better Auth** (via the `@thallesp/nestjs-better-auth` NestJS integration):

- **Cookie-based sessions** — the `better-auth.session_token` HTTP-only cookie is set on sign-in/sign-up and sent automatically by the browser.
- **DB-backed sessions** (7-day expiry, refreshed on activity) stored in the `session` table.
- **Passwords** are hashed with **scrypt** and stored in the `account` table (never in the user row).
- **Native `/api/auth/*` endpoints** handle sign-up, sign-in, sign-out, password reset, change-password, and session retrieval. These endpoints use Better Auth's native request/response shapes (no `{ data, meta }` envelope).
- Feature routes are protected by a **global deny-by-default guard**; the authenticated user is available via the `@Session()` decorator.
- **Cloudflare Turnstile** is enforced on sign-up/sign-in/password-reset via Better Auth's built-in captcha plugin (required in production with a non-test key; can be left empty or set to Cloudflare's test key in dev/test).
- **Rate limiting** on auth endpoints is handled by Better Auth's built-in rate limiter.

**Auth flow:**

1. `POST /api/auth/sign-up/email` — Create account (name, email, password + `x-captcha-response` header)
2. `POST /api/auth/sign-in/email` — Sign in, sets the session cookie
3. All subsequent requests include the session cookie automatically
4. `POST /api/auth/sign-out` — Revoke the current session
5. `POST /api/auth/request-password-reset` / `POST /api/auth/reset-password` — Password reset flow
6. `POST /api/auth/change-password` — Change password (optionally revokes other sessions)
7. `GET /api/auth/get-session` — Retrieve the current session

> **Breaking change for clients:** the old JWT/refresh-token flow is gone. Clients must use cookie-based sessions (e.g. the `better-auth/client` package) instead of `Authorization: Bearer` tokens.

Interactive API docs are available via **Scalar UI** at:

```
http://localhost:3000/docs
```

The OpenAPI spec is auto-generated from decorators using `@nestjs/swagger`. All endpoints, request bodies, query params, and response types are documented.

---

## Features & Endpoints

### Auth

| Method | Path                        | Auth    | Description                     |
| ------ | --------------------------- | ------- | ------------------------------- |
| `POST` | `/api/auth/register`        | No      | Register a new user             |
| `POST` | `/api/auth/login`           | No      | Login, returns tokens           |
| `POST` | `/api/auth/refresh`         | Refresh | Refresh access token            |
| `POST` | `/api/auth/logout`          | Refresh | Revoke current refresh token    |
| `POST` | `/api/auth/logout-all`      | JWT     | Revoke all refresh tokens       |
| `POST` | `/api/auth/forgot-password` | No      | Send password reset email       |
| `POST` | `/api/auth/reset-password`  | No      | Reset password with token       |
| `POST` | `/api/auth/change-password` | JWT     | Change password (authenticated) |

### Users

| Method  | Path            | Auth | Description                 |
| ------- | --------------- | ---- | --------------------------- |
| `GET`   | `/api/users/me` | JWT  | Get current user profile    |
| `PATCH` | `/api/users/me` | JWT  | Update current user profile |

### Job Applications

| Method   | Path                        | Auth | Description                               |
| -------- | --------------------------- | ---- | ----------------------------------------- |
| `GET`    | `/api/job-applications`     | JWT  | List applications (paginated, filterable) |
| `POST`   | `/api/job-applications`     | JWT  | Create a new application                  |
| `GET`    | `/api/job-applications/:id` | JWT  | Get application by ID                     |
| `PATCH`  | `/api/job-applications/:id` | JWT  | Update application                        |
| `DELETE` | `/api/job-applications/:id` | JWT  | Soft-delete application                   |

Applications support filtering by **status**, **company**, **date range**, and **employment type**.

### Interviews

| Method   | Path                                                | Auth | Description                        |
| -------- | --------------------------------------------------- | ---- | ---------------------------------- |
| `GET`    | `/api/job-applications/:id/interviews`              | JWT  | List interviews for an application |
| `POST`   | `/api/job-applications/:id/interviews`              | JWT  | Schedule an interview              |
| `GET`    | `/api/job-applications/:id/interviews/:interviewId` | JWT  | Get interview details              |
| `PATCH`  | `/api/job-applications/:id/interviews/:interviewId` | JWT  | Update interview                   |
| `DELETE` | `/api/job-applications/:id/interviews/:interviewId` | JWT  | Soft-delete interview              |

Interview types: `SCREENING`, `PHONE`, `TECHNICAL`, `FINAL`, `HR`, `OTHER`.

### Status Changelogs

| Method | Path                                          | Auth | Description                |
| ------ | --------------------------------------------- | ---- | -------------------------- |
| `GET`  | `/api/job-applications/:id/status-changelogs` | JWT  | View status change history |

Status changes are automatically recorded whenever an application's status is updated.

### Settings

| Method  | Path            | Auth | Description          |
| ------- | --------------- | ---- | -------------------- |
| `GET`   | `/api/settings` | JWT  | Get user settings    |
| `PATCH` | `/api/settings` | JWT  | Update user settings |

Settings include: `language`, `defaultCurrency`, and `emailNotifications`.

---

## Database

### Schema Overview

| Table                        | Description                                              |
| ---------------------------- | -------------------------------------------------------- |
| `users`                      | User accounts (email, password hash, name, avatar)       |
| `settings`                   | Per-user settings (language, currency, notifications)    |
| `refresh_tokens`             | JWT refresh tokens (revocable, time-limited)             |
| `password_reset_tokens`      | Time-limited password reset tokens                       |
| `job_applications`           | Core entity: company, position, salary, status, contacts |
| `status_changelogs`          | Immutable audit trail of status transitions              |
| `job_application_interviews` | Scheduled interviews linked to applications              |

All primary keys are **CUID2** strings (collision-resistant, sortable). Foreign keys use cascading deletes.

### Application Status Pipeline

```
DRAFT → APPLIED → SCREENING → INTERVIEW → TECHNICAL_INTERVIEW
                                              ↓
                                        FINAL_INTERVIEW
                                              ↓
                                           OFFER
                                          /      \
                                    ACCEPTED    REJECTED | WITHDRAWN
```

When a status is updated, a `status_changelogs` record is automatically created with the old and new status.

### Migrations

Migrations are managed with **Drizzle Kit**:

```bash
# Generate migrations from schema changes
pnpm exec drizzle-kit generate

# Apply pending migrations
pnpm exec drizzle-kit migrate

# View migration status
pnpm exec drizzle-kit check
```

SQL migration files are stored in `src/db/migrations/` and are committed to version control.

---

## Testing

### Unit Tests

```bash
pnpm test              # Run all unit tests
pnpm test:watch        # Watch mode
pnpm test:cov          # Coverage report
```

Controller tests mock services; service tests use a mocked database layer.

### E2E Tests

```bash
pnpm test:e2e          # Run all E2E tests (uses real test DB)
```

E2E tests spin up a real NestJS application with a test PostgreSQL database. The test infrastructure:

- **`test/setup.ts`** — Creates the test database and applies migrations
- **`test/teardown.ts`** — Drops the test database
- **`test/env-setup.ts`** — Loads `.env.test` before tests run
- **`test/helpers/test-utils.ts`** — Shared test helpers (e.g., authenticated requests)

E2E tests are organized by feature in `test/features/`:

```
test/features/
├── auth/
│   ├── register.e2e-spec.ts
│   ├── login.e2e-spec.ts
│   ├── logout.e2e-spec.ts
│   ├── logout-all.e2e-spec.ts
│   ├── refresh.e2e-spec.ts
│   ├── forgot-password.e2e-spec.ts
│   └── reset-password.e2e-spec.ts
├── job-applications/
├── settings/
└── users/
```

---

## Linting & Formatting

Biome handles both linting and formatting. This package's [`biome.json`](biome.json) extends the shared [`@repo/biome-config`](../../packages/biome-config) and adds the NestJS-specific settings (decorator parsing, 120-character lines). Run these from `apps/api`, or `pnpm check` from the repository root to cover every package:

```bash
pnpm lint              # Lint and auto-fix
pnpm lint:check        # Lint check only (CI)
pnpm format            # Format all files
pnpm check             # Run both lint and format with auto-fix
```

Key Biome settings:

- **Quote style:** single quotes
- **Trailing commas:** always
- **Git integration:** respects `.gitignore`
- **Ignores:** `dist/`, `coverage/`, generated migration snapshots

---

## Scripts Reference

| Script                           | Description                                    |
| -------------------------------- | ---------------------------------------------- |
| `pnpm build`                     | Compile TypeScript to `dist/`                  |
| `pnpm start`                     | Start production server                        |
| `pnpm start:dev`                 | Start with hot reload                          |
| `pnpm start:debug`               | Start with Node.js debugger                    |
| `pnpm start:prod`                | Run compiled output with `NODE_ENV=production` |
| `pnpm lint`                      | Lint and auto-fix with Biome                   |
| `pnpm lint:check`                | Lint check only (no fixes)                     |
| `pnpm format`                    | Format with Biome                              |
| `pnpm check`                     | Full Biome check (lint + format, auto-fix)     |
| `pnpm test`                      | Run unit tests                                 |
| `pnpm test:watch`                | Run tests in watch mode                        |
| `pnpm test:cov`                  | Run tests with coverage                        |
| `pnpm test:e2e`                  | Run end-to-end tests                           |
| `pnpm exec drizzle-kit generate` | Generate DB migration files                    |
| `pnpm exec drizzle-kit migrate`  | Apply DB migrations                            |
| `pnpm exec drizzle-kit check`    | Check migration status                         |

---

## Environment Variables

| Variable               | Required | Default                   | Description                                                                                 |
| ---------------------- | -------- | ------------------------- | ------------------------------------------------------------------------------------------- |
| `NODE_ENV`             | No       | `development`             | Environment (`development`, `production`, `test`; `start:prod` sets `production`)           |
| `PORT`                 | No       | `3000`                    | Server port                                                                                 |
| `CORS_ORIGIN`          | Prod     | `FRONTEND_URL` (dev)      | Allowed CORS origin(s), comma-separated; `*` is rejected, `https://` required in production |
| `DATABASE_URL`         | **Yes**  | —                         | PostgreSQL connection string                                                                |
| `BETTER_AUTH_SECRET`   | **Yes**  | —                         | Better Auth secret (≥ 32 chars; `openssl rand -base64 32`)                                  |
| `BETTER_AUTH_URL`      | Prod     | `http://localhost:<PORT>` | Base URL of the API (`https://` required in production)                                     |
| `FRONTEND_URL`         | Prod     | `http://localhost:5173`   | Frontend URL for trusted origins (`https://` required in production)                        |
| `TURNSTILE_SECRET_KEY` | Prod     | `""` (dev)                | Cloudflare Turnstile secret (required in production; Cloudflare test keys rejected in prod) |
| `MAIL_HOST`            | No       | —                         | SMTP server host                                                                            |
| `MAIL_PORT`            | No       | `587`                     | SMTP server port                                                                            |
| `MAIL_SECURE`          | No       | `false`                   | Use TLS for SMTP                                                                            |
| `MAIL_USER`            | No       | —                         | SMTP username                                                                               |
| `MAIL_PASSWORD`        | No       | —                         | SMTP password                                                                               |
| `MAIL_FROM`            | No       | —                         | From address for outgoing emails                                                            |

All environment variables are validated at application startup via `src/config/env.validation.ts`. The app will refuse to start if required variables are missing or invalid.

---

## Security

- **Passwords** are hashed with bcryptjs (12 rounds). Plain-text passwords are never logged or stored.
- **JWT access tokens** are short-lived (default 15 minutes).
- **Refresh tokens** are stored in the database, associated with users, and individually revocable.
- **HTTP-only cookies** prevent XSS access to tokens.
- **Refresh token cookie `SameSite`**: In production the refresh cookie is set with `SameSite=None; Secure` so the browser sends it on cross-origin `POST /auth/refresh` requests when the frontend and API are on different origins. In development/test it is `SameSite=Lax` (no `Secure`) for local HTTP. Same-origin production deployments may prefer `SameSite=Lax` for additional CSRF protection — see `src/auth/auth.controller.ts`.
- **Cloudflare Turnstile** prote**scrypt** (Better Auth default) and stored in the `account` table. Plain-text passwords are never logged or stored.
- **Cookie-based sessions** use HTTP-only, SameSite cookies; `Secure` is enabled in production.
- **Sessions are DB-backed and revocable** — signing out or resetting the password invalidates sessions.
- **`BETTER_AUTH_SECRET`** is validated at startup (≥ 32 chars) and used for signing/encryption.
- **Cloudflare Turnstile** protects sign-up, sign-in, and password-reset endpoints from bots.
- **Rate limiting** on auth endpoints (Better Auth built-in) plus the global ThrottlerGuard for feature routes.
- **Helmet** sets secure HTTP headers.
- **Global ValidationPipe** strips unknown properties (`forbidNonWhitelisted: true`) to prevent mass-assignment attacks.
- **CORS** is configured per environment with explicit origins in production; Better Auth `trustedOrigins` validates redirect targets.
- **Account deletion** (`DELETE /users/me`) uses Better Auth's `deleteUser` with built-in fresh-session/password check

### Production Build

```bash
pnpm build
```

The compiled output goes to `dist/`.

### Start Production Server

```bash
NODE_ENV=production pnpm start:prod
```

Ensure all required environment variables are set in the production environment (see [Environment Variables](#environment-variables)). A `.env` file is not used in production — inject variables directly into the environment.

### Docker

For containerized deployment, refer to the monorepo root's `docker-compose.yaml` which orchestrates PostgreSQL and other services. The API is part of a pnpm workspace, so an image must be built from the repository root, not from `apps/api` alone. Use `turbo prune job-app-tracker-api --docker` to produce a minimal workspace for the image; see Turborepo's Docker guide (`node_modules/turbo/docs/guides/tools/docker.mdx`).

---

## Related Documentation

- [Monorepo Architecture](../../docs/architecture.md)
- [Coding Standards](../../docs/coding-standards.md)
- [Folder Structure](../../docs/folder-structure.md)
- [Web Frontend](../web/)

```bash
# Development (watch mode)
pnpm start:dev

# Production
pnpm build
pnpm start:prod
```

## API Documentation

Interactive API documentation is available at:

```
http://localhost:3000/docs
```

Powered by Scalar — a modern, interactive API reference UI. All endpoints, request bodies, and response schemas are auto-documented via OpenAPI/Swagger decorators.

## API Endpoints

### Auth (`/auth`)

| Method | Path             | Description              | Auth Required |
| ------ | ---------------- | ------------------------ | ------------- |
| POST   | `/auth/register` | Register a new user      | No            |
| POST   | `/auth/login`    | Log in                   | No            |
| GET    | `/auth/profile`  | Get current user profile | Yes (JWT)     |

## Request/Response Examples

### POST /auth/register

Request:

```json
{
  "email": "user@example.com",
  "password": "Str0ngP@ss!",
  "firstName": "John",
  "lastName": "Doe"
}
```

Response (201):

```json
{
  "data": {
    "user": {
      "id": "clxr7k0tn0000hc8e0v4zabc1",
      "email": "user@example.com",
      "firstName": "John",
      "lastName": "Doe",
      "createdAt": "2026-01-01T00:00:00.000Z",
      "updatedAt": "2026-01-01T00:00:00.000Z",
      "deletedAt": null
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIs..."
  },
  "meta": {
    "timestamp": "2026-01-01T00:00:00.000Z"
  }
}
```

### POST /auth/login

Request:

```json
{
  "email": "user@example.com",
  "password": "Str0ngP@ss!"
}
```

Response (200): Same shape as register response.

### GET /auth/profile

Headers: `Authorization: Bearer <accessToken>`

Response (200):

```json
{
  "data": {
    "id": "clxr7k0tn0000hc8e0v4zabc1",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "createdAt": "2026-01-01T00:00:00.000Z",
    "updatedAt": "2026-01-01T00:00:00.000Z",
    "deletedAt": null
  },
  "meta": {
    "timestamp": "2026-01-01T00:00:00.000Z"
  }
}
```

### Error Response Format

```json
{
  "error": {
    "code": 400,
    "message": "Validation failed",
    "details": [{ "field": "email", "message": "email must be an email" }]
  },
  "meta": {
    "timestamp": "2026-01-01T00:00:00.000Z"
  }
}
```

## Running Tests

### Unit Tests

```bash
pnpm test
```

Unit tests cover service and controller logic with mocked Drizzle and JWT dependencies. No database connection required.

### End-to-End (E2E) Tests

```bash
pnpm test:e2e
```

E2E tests send real HTTP requests to the full NestJS application and verify auth flows end-to-end.

**How it works:**

1. E2E tests connect to a **PostgreSQL test database** — set via `DATABASE_URL` in `.env.test`
2. Test environment variables are loaded from `.env.test` (never hardcoded)
3. Global setup (`test/setup.ts`) creates the required tables in the test database
4. The test app uses the same DrizzleService connected to the test database
5. Each test suite cleans its own data before running
6. After all tests complete, tables are dropped by the teardown script

### Test Coverage

```bash
pnpm test:cov
```

## Project Structure

```
src/
├── └── better-auth.ts
├── common/
│   ├── filters/
│   │   └── http-exception.filter.ts
│   └── interceptors/
│       └── response.interceptor.ts
├── db/
│   ├── database.ts
│   ├── drizzle.module.ts
│   ├── drizzle.service.ts
│   ├── schema.ts
│   └── migrations/
├── features/
│   └── users/
│       ├── users.module.ts
│       ├── users.controller.ts
│       ├── users.service.ts
│       ├── users.service.spec.ts
│       └── dto/
│           └── update-user.dto.ts
├── app.module.ts
├── app.controller.ts
├── app.service.ts
└── main.ts
```

## Security

- Passwords hashed with scrypt (Better Auth default), stored in the `account` table
- Cookie-based sessions with HTTP-only/SameSite attributes; Secure in production
- Better Auth secret validated at startup (≥ 32 chars)
- ValidationPipe with whitelist/forbidNonWhitelisted enabled
- User passwords never stored on or returned from the user row
- Spasswords excluded from all API responses
- JWT secrets stored in environment variables only

## License

UNLICENSED
