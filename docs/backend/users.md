# User Management

## Overview

User management is implemented in the authentication service.

The implementation follows a layered structure:

```text
apps/auth/src/
├── controllers/
├── interfaces/
├── middlewares/
├── repositories/
├── routes/
└── services/
```

The repository uses Drizzle ORM through `@workspace/db-auth`.

## User roles

The current roles are:

| Role    | Description                  |
| ------- | ---------------------------- |
| `USER`  | Standard authenticated user. |
| `ADMIN` | Administrative user.         |

The role definitions are exported by `@workspace/types`.

## User and profile data

The API returns a combined object:

```json
{
  "user": {
    "id": "user-id",
    "name": "Example User",
    "email": "user@example.com",
    "role": "USER"
  },
  "profile": {
    "userId": "user-id",
    "displayName": "Example User",
    "bio": null,
    "timezone": "UTC"
  }
}
```

This is an illustrative response shape. Actual fields depend on the database record.

The repository uses a left join between `user` and `user_profile`.

## Endpoints

The user router is mounted at `/users`.

| Method | Endpoint          | Access        | Description                        |
| ------ | ----------------- | ------------- | ---------------------------------- |
| GET    | `/users`          | Admin         | Retrieve all users.                |
| GET    | `/users/me`       | Authenticated | Retrieve the current user's data.  |
| GET    | `/users/:id`      | Public        | Retrieve a user by ID.             |
| PATCH  | `/users/me`       | Authenticated | Update the current user's data.    |
| PATCH  | `/users/:id`      | Admin         | Update another user's data.        |
| PUT    | `/users/:id/role` | Admin         | Update a user's role.              |
| DELETE | `/users/me`       | Authenticated | Delete the current user's account. |
| DELETE | `/users/:id`      | Admin         | Delete another user's account.     |

## Access control

The routes use `requireAuth` and `requireRole`.

- Personal routes require a valid session.
- Administrative routes require a valid session and the `ADMIN` role.
- `GET /users/:id` is currently public and does not use authentication middleware.

The public user lookup should be reviewed before production. It currently returns the user/profile object produced by the repository, so it may expose fields that should not be publicly accessible.

## Profile updates

The shared `updateProfileSchema` defines the intended profile input shape.

It supports optional values for:

- `name`
- `email`
- `image.url`
- `image.key`

The current controllers pass request bodies to the repository. The route implementation does not currently attach Zod validation middleware to these endpoints.

Add request validation before relying on the schema as an API security boundary.

## Deletion behavior

Deleting a user removes the corresponding user record.

The `user_profile`, `session`, and `account` tables define foreign keys with cascading deletion from the user record.

The profile is therefore deleted when its associated user is deleted.

## Implementation notes

The service layer delegates operations to the repository.

The repository is responsible for:

- Finding one user with their profile.
- Listing users with their profiles.
- Updating user fields.
- Updating roles.
- Deleting users.

Some controllers currently call the repository directly for update and deletion operations. Keep this in mind when refactoring the application layers.
