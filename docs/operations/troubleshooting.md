# Troubleshooting

This document contains common local development checks for Veyra.

## Dependency installation fails

Check the installed versions:

```bash
node --version
pnpm --version
```

Then reinstall dependencies:

```bash
pnpm install
```

If the workspace configuration has changed, verify that the package is included by `pnpm-workspace.yaml`.

## PostgreSQL is unavailable

Check the container:

```bash
docker compose ps postgres
docker compose logs postgres
```

The local host port is:

```text
127.0.0.1:5433
```

Verify that `DATABASE_URL` uses the correct host port when connecting from the host machine.

Inside the Docker network, services should use the Compose service name and container port.

## Redis is unavailable

Check Redis:

```bash
docker compose ps redis
docker compose logs redis
```

The host port is `6379`.

Other containers should connect using:

```text
redis:6379
```

## Database connection errors

Verify:

- PostgreSQL is running and healthy.
- `DATABASE_URL` is defined.
- The username and password are correct.
- The database exists.
- The host and port match the connection location.

The database package throws an error when `DATABASE_URL` is missing.

## Migration errors

Run migrations from the database workspace:

```bash
pnpm --filter @workspace/db-auth db:migrate
```

Check the Drizzle configuration and confirm that `DATABASE_URL` is available to the process.

Review the SQL migration files in:

```text
packages/db/auth/drizzle/
```

Do not manually edit an already-applied migration in a shared environment.

## Authentication requests fail

Check:

- The authentication service is running.
- `DATABASE_URL` points to the expected database.
- `GATEWAY_URL` matches the browser origin.
- The request includes the expected origin and session cookies.
- The request uses the correct Better Auth endpoint.

Inspect the authentication service logs for details.

## CORS errors

The authentication service uses `GATEWAY_URL` as its allowed origin.

In development, the fallback origin is:

```text
http://localhost:8000
```

when `GATEWAY_URL` is not defined and `NODE_ENV` is `development`.

Set the variable to the actual frontend or gateway origin when necessary.

## Integration tests fail to create a database

The test setup creates temporary PostgreSQL databases.

Verify that the test database connection:

- Points to a PostgreSQL server.
- Uses a user with database creation privileges.
- Uses a valid administrative database connection.
- Is configured in `apps/auth/tests/.env.test`.

The test database name must use the `veyra_test_` prefix.

## LiveKit does not start

Check Redis first:

```bash
docker compose logs redis
```

Then inspect LiveKit:

```bash
docker compose logs livekit
```

Verify that the configuration file exists:

```text
infrastructure/livekit/livekit.yml
```

Check that the Redis address is `redis:6379` when running inside Compose.

## RustFS buckets are missing

Inspect the storage containers:

```bash
docker compose logs storage
docker compose logs rustfs-init
```

The initialization service creates:

- `veyra-assets`
- `veyra-recordings`

It waits for the RustFS API to become available before creating the buckets.

## Useful diagnostic commands

```bash
docker compose ps
docker compose logs -f
pnpm turbo typecheck
pnpm turbo lint
pnpm --filter auth test
```
