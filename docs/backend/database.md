# Database

## Overview

Veyra currently uses PostgreSQL for authentication and user data.

Database access is implemented with Drizzle ORM and the `postgres` client.

The shared database package is:

```text
packages/db/auth
```

Its workspace name is:

```text
@workspace/db-auth
```

## Connection

The database client is created in:

```text
packages/db/auth/src/client.ts
```

The package reads the connection string from:

```text
DATABASE_URL
```

The client uses a maximum pool size of 10 connections.

The package exports:

- `client`: the postgres-js client.
- `db`: the Drizzle database instance.
- Schema definitions and inferred types.

## Schema

The current authentication schema includes the following tables:

### `user`

Stores Better Auth user records.

Important fields:

- `id`
- `name`
- `email`
- `emailVerified`
- `image`
- `createdAt`
- `updatedAt`
- `role`
- `imageKey`

The `role` field supports `USER` and `ADMIN`.

### `user_profile`

Stores additional profile information separately from authentication data.

Fields include:

- `id`
- `userId`
- `displayName`
- `bio`
- `timezone`
- `createdAt`
- `updatedAt`

Each profile belongs to one user. The `userId` field is unique and references `user.id` with cascading deletion.

### `session`

Stores authentication sessions.

It includes the session token, expiration, user reference, IP address, and user agent.

### `account`

Stores authentication account/provider information, including provider identifiers and token-related fields.

### `verification`

Stores verification records with an identifier, value, and expiration timestamp.

## Relationships

The schema defines relations between users, profiles, sessions, and accounts.

```mermaid
erDiagram
    USER ||--o| USER_PROFILE : has
    USER ||--o{ SESSION : owns
    USER ||--o{ ACCOUNT : owns
```

The user-profile relationship is one-to-one. Sessions and accounts are one-to-many.

## Migrations

Migration files are stored in:

```text
packages/db/auth/drizzle/
```

Current migrations include:

- `0000_init.sql`
- `0001_add-user-profile.sql`

The Drizzle Kit configuration is:

```text
packages/db/auth/drizzle.config.ts
```

It reads the schema from `src/schema/**/*.ts` and writes migration files to `drizzle/`.

## Database commands

Generate migrations:

```bash
pnpm --filter @workspace/db-auth db:generate
```

Apply migrations:

```bash
pnpm --filter @workspace/db-auth db:migrate
```

Push the schema directly:

```bash
pnpm --filter @workspace/db-auth db:push
```

Start Drizzle Studio:

```bash
pnpm --filter @workspace/db-auth db:studio
```

Set `DATABASE_URL` before running these commands.

## Schema change workflow

For a tracked schema change:

1. Update the relevant Drizzle schema file.
2. Generate a migration.
3. Review the generated SQL.
4. Apply the migration to the development database.
5. Run the relevant tests.
6. Commit the schema and migration together.

Avoid changing an already-applied migration in shared environments.

## Type exports

Database-derived types are defined in:

```text
packages/db/auth/src/schema/types.ts
```

They are inferred from Drizzle table definitions.

The `@workspace/types` package re-exports selected database types for use by applications.

## Test databases

Authentication integration tests create a temporary PostgreSQL database.

The database name must match the `veyra_test_` prefix.

The test setup applies the existing Drizzle migrations and drops the temporary database after the test run.

The configured PostgreSQL user must have permission to create and drop databases.
