# Veyra Documentation

Welcome to the technical documentation for Veyra.

This documentation describes the repository structure, architecture, development workflow, backend implementation, infrastructure, and testing practices.

## Documentation index

### Architecture

Technical information about the system design and its components.

- [Architecture overview](architecture/overview.md)
- [Services and packages](architecture/services.md)
- [Service communication](architecture/communication.md)

### Development

Instructions for setting up and working on the project.

- [Development setup](development/setup.md)
- [Environment configuration](development/environment.md)
- [Available commands](development/commands.md)

### Backend

Documentation for backend applications and shared backend packages.

- [Authentication](backend/authentication.md)
- [User management](backend/users.md)
- [Database](backend/database.md)

### Frontend

Documentation for the web application and shared UI package.

- [Web application](frontend/overview.md)

### Infrastructure

Documentation for the local development infrastructure.

- [Docker Compose](infrastructure/docker.md)
- [LiveKit](infrastructure/livekit.md)

### Testing

Testing conventions and available test workflows.

- [Testing strategy](testing/strategy.md)

### Operations

Operational information.

- [Logging](operations/logging.md)

## Project status

Veyra is under active development.

The documentation distinguishes between:

- **Implemented:** functionality available in the current repository.
- **Partially implemented:** functionality for which only some components are present.
- **Planned:** functionality intended for future development but not yet implemented.

A directory, package, dependency, or infrastructure container does not automatically imply that a complete application feature is available.

## Documentation principles

1. Describe the current implementation accurately.
2. Do not document planned functionality as implemented.
3. Keep examples consistent with the source code.
4. Prefer explicit commands and configuration examples.
5. Update the documentation when application behavior or architecture changes.

## Contributing to documentation

When changing the implementation, update the related documentation in the same change.

Use relative Markdown links so that documentation remains navigable directly from the repository.
