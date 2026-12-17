# Environment Configuration

Veyra reads its configuration from environment variables. Environment files are
not committed (`.env*` is git-ignored), so create them locally.

## Files

| File                        | Used by        | Loaded by                                          |
| --------------------------- | -------------- | -------------------------------------------------- |
| `.env` (repository root)    | Docker Compose | Docker Compose automatically                       |
| `apps/auth/.env`            | Auth service   | `tsx --env-file=.env` in `pnpm --filter auth dev`  |
| `apps/auth/tests/.env.test` | Auth tests     | `tests/setup.ts` and `tests/setup/global-setup.ts` |

## Docker Compose (`.env`)

| Variable            | Description            |
| ------------------- | ---------------------- |
| `POSTGRES_USER`     | PostgreSQL user        |
| `POSTGRES_PASSWORD` | PostgreSQL password    |
| `POSTGRES_DB`       | Default database name  |
| `RUSTFS_ACCESS_KEY` | RustFS / S3 access key |
| `RUSTFS_SECRET_KEY` | RustFS / S3 secret key |

```env
POSTGRES_USER=veyra
POSTGRES_PASSWORD=change-me
POSTGRES_DB=veyra
RUSTFS_ACCESS_KEY=change-me
RUSTFS_SECRET_KEY=change-me-too
```

## Authentication service (`apps/auth/.env`)

| Variable       | Required | Default | Description                                    |
| -------------- | -------- | ------- | ---------------------------------------------- |
| `DATABASE_URL` | Yes      | -       | PostgreSQL connection string.                  |
| `GATEWAY_URL`  | Yes      | -       | Allowed browser origin (CORS and Better Auth). |
| `PORT`         | No       | `8001`  | HTTP port.                                     |
| `NODE_ENV`     | No       | -       | Environment name.                              |
| `LOG_LEVEL`    | No       | `info`  | Pino log level.                                |

```env
DATABASE_URL=postgres://veyra:change-me@localhost:5433/veyra
GATEWAY_URL=http://localhost:3000
NODE_ENV=development
```

- PostgreSQL is published on host port **5433**, not 5432.
- `GATEWAY_URL` is a single origin. The gateway app does not exist yet, so use
  the origin of the client calling the service (the Next.js dev server is
  `http://localhost:3000`).
- If `GATEWAY_URL` is unset, CORS falls back to `http://localhost:8000` only
  when `NODE_ENV=development`. Better Auth `trustedOrigins` has no fallback.

## Database commands

`packages/db/auth/drizzle.config.ts` reads `DATABASE_URL` from the process
environment and no dotenv loader is configured. Export it first:

```bash
export DATABASE_URL=postgres://veyra:change-me@localhost:5433/veyra
pnpm --filter @workspace/db-auth db:migrate
```

## Tests (`apps/auth/tests/.env.test`)

```env
DATABASE_URL=postgres://veyra:change-me@localhost:5433/postgres
GATEWAY_URL=http://localhost:3000
NODE_ENV=test
```

- The database name in `DATABASE_URL` is ignored: the setup connects to
  `/postgres` and creates a temporary `veyra_test_<uuid>` database.
- The user must be allowed to create and drop databases.
- `GATEWAY_URL` is sent as the `Origin` header by the tests.
