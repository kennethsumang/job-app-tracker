# Job App Tracker API

A NestJS REST API for the **Job App Tracker** application — manage job applications through a Kanban-style pipeline, schedule interviews, and authenticate users via Google OAuth 2.0.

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
| Language    | TypeScript                                                  |
| Database    | PostgreSQL 17                                               |
| ORM         | Drizzle ORM                                                 |
| Auth        | Better Auth (Google OAuth 2.0 + cookie-based sessions)      |
| Validation  | class-validator + class-transformer (global ValidationPipe) |
| API Docs    | Swagger + Scalar UI at `/docs`                              |
| Mail        | Nodemailer + Handlebars templates (account deletion emails) |
| IDs         | CUID2 (collision-resistant, sortable)                       |
| Testing     | Jest 30 + supertest                                         |
| Lint/Format | Biome 2.6                                                   |

## Prerequisites

- **Node.js** 24+
- **pnpm** 11 (run `corepack enable`)
- **PostgreSQL** 17 (via Docker Compose or local install)
- **Google Cloud OAuth 2.0 Client** (Web Application client with Authorized Redirect URI `<BETTER_AUTH_URL>/api/auth/callback/google`)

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

2. Edit `.env` with your values, including `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. See [Environment Variables](#environment-variables) for a full reference.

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
apps/api/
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
│   │   └── better-auth.ts      # betterAuth() instance factory (Google OAuth + delete-account email)
│   ├── common/                 # Shared infrastructure
│   │   ├── filters/            # Global HTTP exception filter
│   │   ├── interceptors/       # Response wrapping interceptor
│   │   ├── security/           # Helmet global defaults & /docs-scoped CSP
│   │   ├── validators/         # Custom class-validator decorators (IANA timezone, numeric bounds)
│   │   └── timezone-utils.ts
│   ├── config/                 # Environment validation
│   │   └── env.validation.ts
│   ├── db/                     # Database layer
│   │   ├── database.ts         # Shared pg Pool + Drizzle instance (verified TLS for remote hosts)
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
│   │   │   ├── application-notes/  # Application notes sub-feature
│   │   │   ├── interviews/         # Interview sub-feature
│   │   │   └── status-changelogs/  # Status audit sub-feature
│   │   ├── settings/
│   │   └── users/
│   ├── mail/                   # Email templates (Handlebars)
│   │   └── templates/
│   │       └── delete-account.hbs
│   └── mailer/                 # Mailer module (Nodemailer)
│       └── mailer.module.ts
├── test/                       # Test infrastructure
│   ├── jest-e2e.json           # E2E Jest config
│   ├── setup.ts                # Global test setup (DB creation)
│   ├── teardown.ts             # Global test teardown (DB cleanup)
│   ├── env-setup.ts            # Test env loading
│   ├── helpers/                # Test utilities (Better Auth session provisioning)
│   └── features/               # E2E tests by feature
└── dist/                       # Build output (gitignored)
```

---

## Architecture

### API Versioning

All NestJS feature endpoints require the `X-Api-Version: 1` header.

### Response Format

All successful NestJS feature responses are wrapped in a consistent envelope:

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

Authentication is provided exclusively by **Better Auth** (via `@thallesp/nestjs-better-auth`) using **Google OAuth 2.0**:

- **Google Sign-in only** — email/password sign-up, sign-in, and password management are disabled (`emailAndPassword: { enabled: false }`).
- **Implicit account provisioning** — first-time Google sign-ins automatically create the `users` row, `account` (`providerId = 'google'`) row, session cookie, and default `settings` row via `databaseHooks.user.create.after`.
- **Cookie-based sessions** — the `better-auth.session_token` HTTP-only cookie is set on OAuth callback and sent automatically by the browser.
- **DB-backed sessions** (7-day expiry, refreshed on activity) stored in the `session` table.
- **Native `/api/auth/*` endpoints** handle Google OAuth initiation/callback, session retrieval, sign-out, and email-verified account deletion. These endpoints use Better Auth's native request/response shapes (no `{ data, meta }` envelope).
- **Global deny-by-default guard** — feature routes require a valid session cookie; the authenticated user is injected via `@Session()`.
- **Rate limiting** on auth endpoints is handled by Better Auth's built-in rate limiter (`/sign-in/social`, `/callback/google`, `/delete-user`).

**Google OAuth flow:**

1. `POST /api/auth/sign-in/social` with `{ provider: "google", callbackURL, errorCallbackURL }` — returns a Google OAuth authorization URL with PKCE + state cookie.
2. User approves consent on Google and is redirected to `GET /api/auth/callback/google?code=...&state=...`.
3. Better Auth exchanges the code, upserts the user and Google account, seeds default settings if new, sets `better-auth.session_token`, and redirects to `callbackURL`.
4. `GET /api/auth/get-session` — retrieves the active session and user profile.
5. `POST /api/auth/sign-out` — revokes the current session and clears the cookie.

**Email-verified account deletion flow:**

1. `DELETE /api/users/me` — triggers Better Auth's `deleteUser` verification email (`delete-account.hbs`) and returns `202 Accepted` `{ data: { message: "Verification email sent" }, meta }`.
2. Clicking the emailed confirmation link hits `GET /api/auth/delete-user/callback?token=...&callbackURL=...`, permanently deletes the user and all cascaded records, clears the session cookie, and redirects to `/?accountDeleted=true`.

---

## API Documentation

Interactive API docs are available outside production via **Scalar UI** at:

```
http://localhost:3000/docs
```

The OpenAPI spec is auto-generated from decorators using `@nestjs/swagger`.

---

## Features & Endpoints

### Auth (`/api/auth/*`)

| Method | Path                             | Auth           | Description                                            |
| ------ | -------------------------------- | -------------- | ------------------------------------------------------ |
| `POST` | `/api/auth/sign-in/social`       | Public         | Initiate Google OAuth 2.0 sign-in (`provider: google`) |
| `GET`  | `/api/auth/callback/google`      | OAuth State    | Complete Google OAuth callback and set session cookie  |
| `GET`  | `/api/auth/get-session`          | Cookie         | Retrieve the current session and user                  |
| `POST` | `/api/auth/sign-out`             | Cookie         | Revoke the current session and clear cookie            |
| `POST` | `/api/auth/delete-user`          | Cookie         | Request account deletion confirmation email            |
| `GET`  | `/api/auth/delete-user/callback` | Cookie + Token | Confirm and permanently delete account                 |

### Users

| Method   | Path            | Auth   | Description                                               |
| -------- | --------------- | ------ | --------------------------------------------------------- |
| `GET`    | `/api/users/me` | Cookie | Get current user profile                                  |
| `PATCH`  | `/api/users/me` | Cookie | Update current user profile                               |
| `DELETE` | `/api/users/me` | Cookie | Send account-deletion confirmation email (`202 Accepted`) |

### Job Applications

| Method   | Path                                | Auth   | Description                               |
| -------- | ----------------------------------- | ------ | ----------------------------------------- |
| `GET`    | `/api/job-applications`             | Cookie | List applications (paginated, filterable) |
| `POST`   | `/api/job-applications`             | Cookie | Create a new application                  |
| `GET`    | `/api/job-applications/:id`         | Cookie | Get application by ID                     |
| `PATCH`  | `/api/job-applications/:id`         | Cookie | Update application                        |
| `DELETE` | `/api/job-applications/:id`         | Cookie | Soft-delete application                   |
| `POST`   | `/api/job-applications/:id/restore` | Cookie | Restore soft-deleted application          |

Applications support filtering by **status**, **company**, **date range**, and **employment type**.

### Interviews

| Method   | Path                                                | Auth   | Description                        |
| -------- | --------------------------------------------------- | ------ | ---------------------------------- |
| `GET`    | `/api/job-applications/:id/interviews`              | Cookie | List interviews for an application |
| `POST`   | `/api/job-applications/:id/interviews`              | Cookie | Schedule an interview              |
| `GET`    | `/api/job-applications/:id/interviews/:interviewId` | Cookie | Get interview details              |
| `PATCH`  | `/api/job-applications/:id/interviews/:interviewId` | Cookie | Update interview                   |
| `DELETE` | `/api/job-applications/:id/interviews/:interviewId` | Cookie | Soft-delete interview              |

Interview types: `SCREENING`, `PHONE`, `TECHNICAL`, `FINAL`, `HR`, `OTHER`.

### Status Changelogs

| Method | Path                                          | Auth   | Description                |
| ------ | --------------------------------------------- | ------ | -------------------------- |
| `GET`  | `/api/job-applications/:id/status-changelogs` | Cookie | View status change history |

Status changes are automatically recorded whenever an application's status is updated.

### Settings

| Method  | Path            | Auth   | Description          |
| ------- | --------------- | ------ | -------------------- |
| `GET`   | `/api/settings` | Cookie | Get user settings    |
| `PATCH` | `/api/settings` | Cookie | Update user settings |

Settings include: `language`, `defaultCurrency`, and `emailNotifications`.

---

## Database

### Schema Overview

| Table                        | Description                                                |
| ---------------------------- | ---------------------------------------------------------- |
| `users`                      | User accounts (email, name, avatar, default currency)      |
| `account`                    | Better Auth OAuth provider links (`providerId = 'google'`) |
| `session`                    | Better Auth DB-backed sessions                             |
| `verification`               | Better Auth OAuth PKCE/state and account-deletion tokens   |
| `settings`                   | Per-user settings (language, currency, notifications)      |
| `job_applications`           | Core entity: company, position, salary, status, contacts   |
| `status_changelogs`          | Immutable audit trail of status transitions                |
| `application_notes`          | Per-application notes                                      |
| `job_application_interviews` | Scheduled interviews linked to applications                |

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

E2E tests spin up a real NestJS application against the PostgreSQL database configured in `.env.test`:

- **`test/setup.ts`** — Drops and recreates the schema in the test database
- **`test/teardown.ts`** — Cleans up after the suite
- **`test/env-setup.ts`** — Loads `.env.test` before tests run
- **`test/helpers/test-utils.ts`** — Provisions Google-linked Better Auth users and signed session cookies via `internalAdapter`

E2E tests are organized by feature in `test/features/`:

```
test/features/
├── auth/
│   └── google-auth.e2e-spec.ts
├── job-applications/
├── settings/
└── users/
```

---

## Linting & Formatting

Biome handles both linting and formatting. This package's [`biome.json`](biome.json) extends the shared [`@repo/biome-config`](../../packages/biome-config) and adds NestJS-specific settings (decorator parsing, 120-character lines).

```bash
pnpm lint              # Lint and auto-fix
pnpm lint:check        # Lint check only (CI)
pnpm format            # Format all files
pnpm check             # Run both lint and format with auto-fix
```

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

| Variable               | Required | Default                   | Description                                                                                                                                                                 |
| ---------------------- | -------- | ------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NODE_ENV`             | No       | `development`             | Environment (`development`, `production`, `test`; `start:prod` sets `production`)                                                                                           |
| `PORT`                 | No       | `3000`                    | Server port                                                                                                                                                                 |
| `CORS_ORIGIN`          | Prod     | `FRONTEND_URL` (dev)      | Allowed CORS origin(s), comma-separated; `*` is rejected, `https://` required in production                                                                                 |
| `TRUST_PROXY`          | No       | `false`                   | Express `trust proxy` setting: `false`, positive hop count (`1`, `2`), or comma-separated proxy IPs/CIDRs/subnets (`loopback`, `10.0.0.0/8`); legacy `true` maps to `1` hop |
| `MAX_BODY_SIZE`        | No       | `100kb`                   | Maximum accepted request body size                                                                                                                                          |
| `DATABASE_URL`         | **Yes**  | —                         | PostgreSQL connection string                                                                                                                                                |
| `BETTER_AUTH_SECRET`   | **Yes**  | —                         | Better Auth secret (≥ 32 chars; `openssl rand -base64 32`)                                                                                                                  |
| `BETTER_AUTH_URL`      | Prod     | `http://localhost:<PORT>` | Base URL of the API (`https://` required in production)                                                                                                                     |
| `FRONTEND_URL`         | Prod     | `http://localhost:5173`   | Frontend URL for trusted origins and callbacks (`https://` required in production)                                                                                          |
| `GOOGLE_CLIENT_ID`     | **Yes**  | —                         | Google OAuth 2.0 Web Client ID                                                                                                                                              |
| `GOOGLE_CLIENT_SECRET` | **Yes**  | —                         | Google OAuth 2.0 Web Client Secret                                                                                                                                          |
| `MAIL_HOST`            | No       | `smtp.example.com`        | SMTP server host (used for account-deletion confirmation emails)                                                                                                            |
| `MAIL_PORT`            | No       | `587`                     | SMTP server port                                                                                                                                                            |
| `MAIL_SECURE`          | No       | `false`                   | Use implicit TLS for SMTP (e.g. port 465); when `false`, `STARTTLS` is required (TLS 1.2+)                                                                                  |
| `MAIL_USER`            | No       | `""`                      | SMTP username                                                                                                                                                               |
| `MAIL_PASSWORD`        | No       | `""`                      | SMTP password                                                                                                                                                               |
| `MAIL_FROM`            | No       | `noreply@example.com`     | From address for outgoing emails                                                                                                                                            |
| `AI_SERVICES_ENABLED`  | No       | `false`                   | Set to `true` to enable AI-powered features (e.g. resume rating)                                                                                                            |
| `AI_PROVIDER`          | No       | Auto-inferred             | Optional explicit provider label for AI usage logs (auto-inferred from `AI_BASE_URL` when unset)                                                                            |
| `AI_BASE_URL`          | When AI enabled | —                  | OpenAI-compatible API base URL (never defaulted); accepts either a base URL (e.g. `https://api.openai.com/v1`, `https://opencode.ai/zen/v1`) or full `.../chat/completions` URL |
| `AI_MODEL_NAME`        | No       | `Qwen/Qwen2.5-3B-Instruct-GGUF:Q4_K_M` | Model name sent in chat completion requests                                                                                                                     |
| `AI_API_KEY`           | No       | `not-needed`              | API key for the configured AI provider (`not-needed` for unauthenticated local servers)                                                                                     |

All environment variables are validated at application startup via `src/config/env.validation.ts`. The app refuses to start if required variables are missing or invalid.

---

## Security

- **Google OAuth 2.0 with PKCE & CSRF state** — no passwords are stored or accepted by the API.
- **Cookie-based sessions** use HTTP-only, SameSite cookies; `Secure` is enabled in production.
- **Sessions are DB-backed and revocable** — signing out invalidates the session immediately.
- **`BETTER_AUTH_SECRET`** is validated at startup (≥ 32 chars) and used for signing/encryption.
- **Rate limiting** on auth endpoints (Better Auth built-in) plus the global `ThrottlerGuard` for feature routes, keyed on Express's `req.ip` resolved via `app.set('trust proxy', ...)` (hop count or trusted proxy CIDRs) to prevent `X-Forwarded-For` spoofing.
- **Helmet** sets strict default HTTP security headers globally (`script-src 'self'`); the relaxed CSP needed by Scalar is scoped exclusively to `/docs` outside production.
- **Global ValidationPipe** strips unknown properties (`forbidNonWhitelisted: true`) to prevent mass-assignment attacks, validates `statuses` query filters against the `ApplicationStatus` enum (capped to the enum size), caps `search` queries at 200 characters (with `\`, `%`, `_` escaped before `ILIKE`), validates salary bounds (`0` to `2,147,483,647`, `salaryMin <= salaryMax`, ISO 4217 `salaryCurrency`), validates all `timezone` parameters as valid IANA timezones via `@IsIanaTimezone()`, and validates `PATCH /api/users/me` inputs (`https://` `image` URLs up to 2048 chars, ISO 4217 `defaultCurrency`, and `name` up to 100 chars).
- **Soft-delete isolation** — trashed job applications (`deletedAt IS NOT NULL`) are excluded from single-record reads, mutations, notes, status changelogs, and interview listings; they are only accessible via `showDeleted=true`, restore, and permanent-delete endpoints.
- **CORS** is configured per environment with explicit origins in production; Better Auth `trustedOrigins` always includes `FRONTEND_URL` alongside `CORS_ORIGIN` to validate redirect targets.
- **Account deletion** (`DELETE /api/users/me`) is throttled and requires clicking a single-use 1-hour emailed confirmation link (`/api/auth/delete-user/callback`) rendered with HTML-escaped Handlebars interpolation (`{{confirmUrl}}`) and an active session.
- **Database TLS** — `src/db/database.ts` automatically enables verified TLS (`ssl: { rejectUnauthorized: true }`) on the `pg` `Pool` when connecting to non-local PostgreSQL hosts (while honoring explicit `sslmode` query parameters and leaving local hosts unencrypted for dev/test).
- **SMTP TLS enforcement** — outgoing SMTP connections enforce TLS 1.2+ (`tls.minVersion = 'TLSv1.2'`), using implicit TLS when `MAIL_SECURE=true` and requiring `STARTTLS` (`requireTLS: true`) when `MAIL_SECURE=false`.

---

## Deployment

### Production Build

```bash
pnpm build
```

The compiled output goes to `dist/`.

### Start Production Server

```bash
NODE_ENV=production pnpm start:prod
```

Ensure all required environment variables (including `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`) are injected into the production environment.

### Docker

For containerized deployment, refer to the monorepo root's `docker-compose.yaml`. Because the API is part of a pnpm workspace, build images from the repository root using `turbo prune job-app-tracker-api --docker`.

## License

UNLICENSED
