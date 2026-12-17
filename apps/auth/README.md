# Authentication Service

The authentication service is an Express application responsible for authentication, session management, and user account operations within Veyra.

**Path:** `apps/auth`

## Technology stack

- Node.js
- TypeScript
- Express
- Better Auth
- Drizzle ORM
- PostgreSQL
- Vitest
- Pino

## Responsibilities

The current implementation provides:

- Email and password registration.
- Email and password sign-in.
- Session retrieval and sign-out.
- User profile retrieval.
- User profile updates.
- User role management.
- User deletion.
- Authentication middleware.
- Role-based authorization middleware.

## Project structure

```text
apps/auth/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── interfaces/
│   ├── lib/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   ├── app.ts
│   ├── index.ts
│   └── server.ts
└── tests/
    ├── integration/
    ├── setup/
    ├── unit/
    ├── setup.ts
    └── vitest.config.ts
```

## Application architecture

User-management operations follow a layered structure:

| Layer        | Responsibility                               |
| ------------ | -------------------------------------------- |
| Routes       | Define HTTP endpoints and middleware.        |
| Middleware   | Authenticate requests and check permissions. |
| Controllers  | Handle HTTP requests and responses.          |
| Services     | Coordinate application operations.           |
| Repositories | Perform database operations.                 |
| Interfaces   | Define service and repository contracts.     |

Better Auth handles its own authentication endpoints.

## Authentication endpoints

Better Auth endpoints are mounted under:

```text
/api/auth/*
```

The service delegates these requests to Better Auth through `toNodeHandler(auth)`.

Common operations include:

- `POST /api/auth/sign-up/email`
- `POST /api/auth/sign-in/email`
- `GET /api/auth/get-session`
- `POST /api/auth/sign-out`

## User endpoints

The user router is mounted at `/users`.

| Method | Endpoint          | Access        |
| ------ | ----------------- | ------------- |
| GET    | `/users`          | Admin         |
| GET    | `/users/me`       | Authenticated |
| GET    | `/users/:id`      | Public        |
| PATCH  | `/users/me`       | Authenticated |
| PATCH  | `/users/:id`      | Admin         |
| PUT    | `/users/:id/role` | Admin         |
| DELETE | `/users/me`       | Authenticated |
| DELETE | `/users/:id`      | Admin         |

See [User Management](../../docs/backend/users.md) for details.

## Middleware

The service provides:

- `requireAuth`: validates the current Better Auth session.
- `requireRole`: checks whether the authenticated user has an allowed role.
- `ErrorHandler`: handles errors forwarded through the Express middleware chain.

## Database

The service uses PostgreSQL through:

```text
@workspace/db-auth
```

Drizzle ORM provides database access and schema management.

The database contains authentication tables and a separate user profile table.

See [Database](../../docs/backend/database.md).

## Environment variables

The application uses:

- `PORT`
- `DATABASE_URL`
- `GATEWAY_URL`
- `NODE_ENV`
- `LOG_LEVEL`

See [Environment Configuration](../../docs/development/environment.md).

## Development

Start the service:

```bash
pnpm --filter auth dev
```

The default port is `8001`.

Health check:

```http
GET /api/health
```

## Testing

Run all tests:

```bash
pnpm --filter auth test
```

Run unit tests:

```bash
pnpm --filter auth test:unit
```

Run integration tests:

```bash
pnpm --filter auth test:integration
```

Generate coverage:

```bash
pnpm --filter auth test:coverage
```

Integration tests use a temporary PostgreSQL database. See [Testing Strategy](../../docs/testing/strategy.md).

## Current limitations

The service is under active development.

Social login providers are not enabled. The complete meeting, participant, and communication workflows are not part of this application yet.
