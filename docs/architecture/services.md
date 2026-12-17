# Services and Packages

This document describes the applications and shared packages currently present in the Veyra repository.

## Applications

### Authentication service

**Path:** `apps/auth`

**Status:** Implemented, under active development.

The authentication service is an Express application.

Its responsibilities include:

- User registration.
- Email and password authentication.
- Session retrieval and termination through Better Auth.
- User profile retrieval and updates.
- User role management.
- User deletion.
- Authentication and role-based authorization middleware.

Main technologies:

- Express
- Better Auth
- Drizzle ORM
- PostgreSQL
- Pino
- Vitest

See [Authentication](../backend/authentication.md) and [User management](../backend/users.md).

### Web application

**Path:** `apps/web`

**Status:** Initial application scaffold.

The web application uses Next.js and React.

The current page is a starter page that demonstrates the shared button component. It is not yet a complete meeting application.

Main technologies:

- Next.js
- React
- Tailwind CSS
- `@workspace/ui`
- `next-themes`

See [Web application](../frontend/overview.md).

## Reserved applications

The following directories are present but do not currently contain complete service implementations:

| Path                | Intended responsibility    | Status      |
| ------------------- | -------------------------- | ----------- |
| `apps/admin`        | Administrative application | Placeholder |
| `apps/chat`         | Chat functionality         | Placeholder |
| `apps/gateway`      | API gateway                | Placeholder |
| `apps/meeting`      | Meeting management         | Placeholder |
| `apps/notification` | Notification workflows     | Placeholder |
| `apps/recording`    | Recording workflows        | Placeholder |

Do not assume these applications expose running HTTP services.

## Shared packages

### `@workspace/db-auth`

**Path:** `packages/db/auth`

Provides the PostgreSQL client, Drizzle ORM instance, authentication schema, profile schema, relations, and inferred database types.

### `@workspace/logger`

**Path:** `packages/logger`

Provides:

- `createLogger()`
- `createHttpLogger()`

The package uses Pino and pino-http.

### `@workspace/types`

**Path:** `packages/types`

Provides shared authentication types, database-derived types, role definitions, request context types, and Zod schemas for authentication and profile inputs.

### `@workspace/tests`

**Path:** `packages/tests`

Provides reusable Vitest configuration, test factories, mocks, and helpers for HTTP and PostgreSQL tests.

### `@workspace/ui`

**Path:** `packages/ui`

Provides shared React UI components, Tailwind styles, and utility functions.

### `@workspace/eslint-config`

**Path:** `packages/eslint-config`

Contains shared ESLint configurations for the workspace.

### `@workspace/typescript-config`

**Path:** `packages/typescript-config`

Contains shared TypeScript configuration presets.

## Reserved packages

The following package directories are present but do not currently expose complete shared implementations:

- `packages/contracts`
- `packages/kafka`
- `packages/storage`

Their intended responsibilities may evolve as the architecture develops.
