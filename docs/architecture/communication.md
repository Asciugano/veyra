# Service Communication

## Current state

The repository does not yet contain a complete inter-service communication layer.

The authentication service currently exposes HTTP endpoints through Express and Better Auth.

The web application is a Next.js application scaffold. A complete authenticated frontend workflow is not yet implemented.

## HTTP communication

The authentication service exposes two groups of endpoints:

- Better Auth endpoints under `/api/auth/*`.
- User-management endpoints under `/users`.

The service uses Express middleware for CORS, HTTP logging, authentication, and authorization.

## Database access

The authentication service accesses PostgreSQL through the shared `@workspace/db-auth` package.

The package exports the Drizzle database instance and schema definitions.

The current implementation uses a shared database package rather than a separate database service.

## Redis

Redis is included in the local infrastructure and is configured as a dependency of the LiveKit server.

The repository does not currently implement a general-purpose Redis messaging layer between Veyra applications.

## LiveKit

LiveKit is included as the real-time media server.

The current configuration defines its listener ports, RTC ports, Redis connection, and development API key.

The complete Veyra meeting lifecycle and LiveKit token provisioning workflow are not implemented in the current application code.

## Future communication boundaries

As new services are implemented, communication contracts should be documented explicitly.

Possible mechanisms include:

- HTTP APIs for request/response communication.
- Event-driven communication for asynchronous workflows.
- Kafka for event streaming, if adopted by the project.
- LiveKit APIs and SDKs for real-time media operations.

These are architectural directions, not claims about existing integrations.

## Guidelines

When introducing service communication:

1. Define the owning service for each operation.
2. Document request and response schemas.
3. Define authentication and authorization requirements.
4. Document retry and timeout behavior.
5. Avoid sharing internal database models as public API contracts.
6. Add integration tests for service boundaries.
