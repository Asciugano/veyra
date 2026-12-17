# Authentication Service

The Authentication Service is responsible for user authentication, session management, and user account operations within Veyra.

It is implemented as an independent Express application and uses Better Auth for authentication workflows.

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

The service currently handles:

- User registration.
- Email and password authentication.
- Session management.
- User retrieval.
- User profile updates.
- User role management.
- User deletion.
- Authentication and authorization middleware.

## Architecture

The service follows a layered structure:

```text
apps/auth/
├── src/
│   ├── config/
│   ├── controllers/
│   ├── lib/
│   ├── middlewares/
│   ├── repositories/
│   ├── routes/
│   ├── services/
│   └── app.ts
└── tests/
    ├── unit/
    └── integration/
```

### Application layers

| Layer        | Responsibility                               |
| ------------ | -------------------------------------------- |
| Routes       | Define HTTP endpoints and middleware         |
| Controllers  | Handle HTTP requests and responses           |
| Services     | Implement application-level operations       |
| Repositories | Handle database access                       |
| Middlewares  | Handle authentication and request processing |
| Lib          | Shared service-specific utilities            |

The repository layer isolates database operations from the application logic.

## Authentication

Better Auth handles authentication and session management.

The service exposes Better Auth endpoints under:

```text
/api/auth/*
```

The authentication middleware validates the current session and attaches the authenticated user's information to the Express request.

The authorization middleware is responsible for checking access permissions based on user roles.

### User roles

Currently supported roles:

| Role  | Description                 |
| ----- | --------------------------- |
| USER  | Standard authenticated user |
| ADMIN | Administrative user         |

## User API

The user routes expose operations for retrieving and managing user accounts.

The implemented operations include:

| Method | Endpoint          | Description                             |
| ------ | ----------------- | --------------------------------------- |
| GET    | `/users`          | Retrieve all users (admin)              |
| GET    | `/users/me`       | Retrieve the authenticated user         |
| GET    | `/users/:id`      | Retrieve a user by ID                   |
| PATCH  | `/users/me`       | Update the authenticated user's profile |
| PATCH  | `/users/:id`      | Update a user's information (admin)     |
| PUT    | `/users/:id/role` | Update a user's role (admin)            |
| DELETE | `/users/me`       | Delete the authenticated user           |
| DELETE | `/users/:id`      | Delete a user (admin)                   |

The API uses HTTP status codes to communicate the outcome of requests.

## Database

The service uses PostgreSQL through the shared `@workspace/db-auth` package.

Drizzle ORM is used for database queries and schema management.

Better Auth manages authentication-related entities, including:

- Users
- Accounts
- Sessions
- Verification records

User profile data is stored separately from authentication data.

## Testing

Vitest is used for automated testing.

The test suite includes:

- Unit tests for controllers, services, repositories, and middleware.
- Integration tests for HTTP endpoints and database operations.

Run the service tests from the monorepo root:

```bash
pnpm --filter auth test
pnpm --filter auth test:coverage
```

The exact available scripts are defined in the service's `package.json`.

## Health check

The service exposes a health endpoint:

```http
GET /api/health
```

It can be used to verify that the application is responding.

## Development status

The authentication service is under active development.

Its responsibilities and API may evolve as additional Veyra services are introduced.
