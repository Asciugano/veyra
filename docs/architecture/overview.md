# Architecture Overview

## Introduction

Veyra is designed as a modular communication platform.

The repository uses a pnpm workspace managed by Turborepo. Applications are located in `apps/`, while reusable code and shared configuration are located in `packages/`.

The architecture is intended to support independently developed application services. However, not every planned service has been implemented yet.

## Architectural principles

The project follows these principles:

- **Separation of concerns:** each application should own a clearly defined responsibility.
- **Shared code:** common types, utilities, configurations, and UI components belong in workspace packages.
- **Explicit boundaries:** applications should communicate through defined interfaces instead of depending on internal implementation details.
- **Independent development:** services should be testable and maintainable separately.
- **Self-hosted infrastructure:** the local environment includes services such as PostgreSQL, Redis, LiveKit, and RustFS.

## Current high-level architecture

```mermaid
flowchart TB
    Browser[Web Browser]
    Web[Next.js Web Application]
    Auth[Express Authentication Service]
    BetterAuth[Better Auth]
    DB[(PostgreSQL)]
    Redis[(Redis)]
    LiveKit[LiveKit Server]
    Storage[RustFS Object Storage]

    Browser --> Web
    Web -.-> Auth
    Auth --> BetterAuth
    Auth --> DB
    LiveKit --> Redis
    Storage -.-> Browser
```

The diagram represents the current applications and local infrastructure. It does not imply that every application integration or end-user workflow is complete.

## Monorepo structure

### Applications

Applications are located in `apps/`.

The currently implemented applications are:

- `apps/auth`: authentication and user management backend.
- `apps/web`: Next.js web application.

Other application directories are reserved for future functionality.

### Shared packages

Shared code is located in `packages/`.

Examples include:

- `@workspace/db-auth`: authentication database client and schema.
- `@workspace/logger`: Pino logging utilities.
- `@workspace/types`: shared types and Zod schemas.
- `@workspace/tests`: shared Vitest configuration and test helpers.
- `@workspace/ui`: shared React components and styles.
- `@workspace/eslint-config`: shared ESLint configuration.
- `@workspace/typescript-config`: shared TypeScript configuration.

## Backend architecture

The authentication application uses a layered structure:

```text
HTTP request
    |
    v
Express routes
    |
    v
Middleware
    |
    v
Controllers
    |
    v
Services
    |
    v
Repositories
    |
    v
Drizzle ORM
    |
    v
PostgreSQL
```

Better Auth handles its own authentication endpoints and session workflows.

The user-management endpoints use Express routes, middleware, controllers, services, and repositories.

## Infrastructure

The root `compose.yml` defines the local infrastructure:

- PostgreSQL
- Redis
- RustFS
- RustFS bucket initialization
- LiveKit

See the [Docker Compose documentation](../infrastructure/docker.md).

## Current limitations

The following areas are not complete application features in the current repository:

- Meeting creation and lifecycle management.
- Participant management.
- Chat and messaging workflows.
- Notification delivery.
- Recording workflows.
- API gateway implementation.
- Kafka-based event communication.
- Complete web application workflows.

These areas may have directories or infrastructure placeholders, but they should be treated as planned work.
