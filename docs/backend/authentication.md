# Authentication

## Overview

Authentication is implemented in `apps/auth` using Better Auth.

The service uses:

- Express for HTTP handling.
- Better Auth for authentication and session management.
- Drizzle ORM for database access.
- PostgreSQL for persistent authentication data.

## Better Auth configuration

The Better Auth instance is defined in:

```text
apps/auth/src/lib/auth.ts
```

The current configuration enables email and password authentication.

```ts
emailAndPassword: {
  enabled: true,
  autoSignIn: true,
}
```

User IDs are generated with Node.js `randomUUIDv7()`.

The Drizzle adapter connects Better Auth to the shared database instance.

## User fields

The Better Auth user model is extended with:

| Field      | Type              | Behavior                                                       |
| ---------- | ----------------- | -------------------------------------------------------------- |
| `role`     | `USER` or `ADMIN` | Defaults to `USER`; clients cannot set it during registration. |
| `imageKey` | string            | Optional image storage key.                                    |

The role field is configured with `input: false`. This prevents a client from assigning an arbitrary role during normal Better Auth user input.

Administrative role changes are handled separately by the user-management API.

## Authentication endpoints

Better Auth endpoints are mounted under:

```text
/api/auth/*
```

The application delegates matching requests to `toNodeHandler(auth)`.

Common workflows include:

| Method | Endpoint                  | Purpose                           |
| ------ | ------------------------- | --------------------------------- |
| POST   | `/api/auth/sign-up/email` | Register with email and password. |
| POST   | `/api/auth/sign-in/email` | Sign in with email and password.  |
| GET    | `/api/auth/get-session`   | Retrieve the current session.     |
| POST   | `/api/auth/sign-out`      | End the current session.          |

Better Auth owns the detailed request and response behavior. Refer to the Better Auth documentation for the complete endpoint contract.

## Session authentication middleware

The middleware is implemented in:

```text
apps/auth/src/middlewares/auth.middleware.ts
```

`requireAuth`:

1. Reads the incoming request headers.
2. Converts them using `fromNodeHeaders`.
3. Calls `auth.api.getSession`.
4. Returns `401` if no valid session exists.
5. Attaches the authenticated user's ID and role to `req.auth`.
6. Calls `next()` when authentication succeeds.

The request context has the following shape:

```ts
{
  userId: string
  userRole: UserRoleType
}
```

If the session does not provide a role, the middleware defaults to `USER`.

## Role-based authorization

`requireRole(...allowedRoles)` checks the role stored in `req.auth`.

If the request has no authenticated context or the role is not allowed, the middleware returns `403`.

Example:

```ts
router.get("/", requireAuth, requireRole(UserRole.ADMIN), getUsers)
```

Authentication and authorization are separate checks:

- `401 Unauthorized`: the request has no valid authenticated session.
- `403 Forbidden`: the user is authenticated but lacks the required role.

## CORS and trusted origins

The allowed browser origin is configured through `GATEWAY_URL`.

The CORS configuration is implemented in:

```text
apps/auth/src/config/cors.ts
```

The same environment variable is used in the Better Auth trusted origins configuration.

## Social authentication

GitHub and Google provider configuration is currently commented out in the source code.

Social login must therefore be considered unimplemented.

## Security considerations

- Never allow public registration to assign the `ADMIN` role.
- Keep session cookies and authentication tokens out of logs.
- Use HTTPS outside local development.
- Configure trusted origins explicitly.
- Protect administrative endpoints with both authentication and role checks.
- Review session expiration and cookie settings before production deployment.
