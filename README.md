# Veyra

Veyra is a real-time communication platform designed for online meetings and collaboration.

The project is organized as a TypeScript monorepo and follows a service-oriented architecture. Its long-term goal is to provide user management, meeting management, real-time audio and video communication, and supporting infrastructure.

> **Project status:** Veyra is under active development. Authentication, user management, shared packages, and the initial web application are present in the repository. Meeting management and the complete real-time communication workflow are not implemented yet.

## Project goals

Veyra aims to provide:

- User registration and authentication.
- User profile and account management.
- Meeting creation and management.
- Real-time audio and video communication.
- A modular backend architecture.
- Self-hosted media infrastructure.
- A web application, with mobile support considered for a later stage.

## Technology stack

| Technology     | Purpose                                     |
| -------------- | ------------------------------------------- |
| Node.js        | JavaScript runtime                          |
| TypeScript     | Application language                        |
| pnpm           | Package manager and workspace management    |
| Turborepo      | Monorepo task orchestration                 |
| Express        | Backend HTTP framework                      |
| Better Auth    | Authentication and session management       |
| PostgreSQL     | Relational database                         |
| Drizzle ORM    | Database access and migrations              |
| Redis          | In-memory data store and LiveKit dependency |
| Next.js        | Web application framework                   |
| React          | User interface                              |
| Tailwind CSS   | Styling                                     |
| Vitest         | Automated testing                           |
| Pino           | Structured application logging              |
| Docker Compose | Local infrastructure                        |
| LiveKit        | Real-time audio/video infrastructure        |
| RustFS         | S3-compatible object storage                |

## Repository structure

```text
veyra/
├── apps/
│   ├── auth/                 # Authentication and user management
│   ├── web/                  # Next.js web application
│   ├── admin/                # Reserved for the administration application
│   ├── chat/                 # Reserved for chat functionality
│   ├── gateway/              # Reserved for API gateway functionality
│   ├── meeting/              # Reserved for meeting management
│   ├── notification/         # Reserved for notifications
│   └── recording/            # Reserved for recording functionality
├── packages/
│   ├── db/auth/              # Authentication database package
│   ├── eslint-config/        # Shared ESLint configurations
│   ├── logger/               # Shared logging utilities
│   ├── tests/                # Shared testing utilities
│   ├── types/                # Shared TypeScript types and schemas
│   ├── typescript-config/    # Shared TypeScript configurations
│   ├── ui/                   # Shared React UI components
│   ├── contracts/            # Reserved for shared contracts
│   ├── kafka/                # Reserved for Kafka integration
│   └── storage/              # Reserved for storage integration
├── docs/                     # Project documentation
├── infrastructure/
│   ├── docker/
│   ├── kafka/
│   ├── livekit/
│   ├── postgres/
│   └── redis/
├── compose.yml
├── package.json
├── pnpm-workspace.yaml
└── turbo.json
```

Some directories are currently placeholders for future development. Their presence does not mean that the corresponding service or integration is operational.

## Requirements

- Node.js `>=20.9.0`
- pnpm `11.25.0` as declared in the root package manifest
- Docker Engine
- Docker Compose

## Getting started

Clone the repository:

```bash
git clone https://github.com/Asciugano/veyra.git
cd veyra
```

Install dependencies:

```bash
pnpm install
```

Configure the environment variables required by the local infrastructure and applications. See [Environment configuration](docs/development/environment.md).

Start the local infrastructure:

```bash
docker compose up --build -d
```

Start the authentication service:

```bash
pnpm --filter auth dev
```

Start the web application in another terminal:

```bash
pnpm --filter web dev
```

The authentication service uses port `8001` by default. The web application uses the default Next.js development port unless configured otherwise.

## Development commands

Run monorepo tasks from the repository root:

```bash
pnpm lint
pnpm format
pnpm typecheck
pnpm build
pnpm dev
```

Run authentication service tests:

```bash
pnpm --filter auth test
pnpm --filter auth test:unit
pnpm --filter auth test:integration
pnpm --filter auth test:coverage
```

See [Development commands](docs/development/commands.md) and [Testing strategy](docs/testing/strategy.md).

## Architecture

Veyra is intended to use independently organized services and shared workspace packages.

The currently implemented backend application is the authentication service. It uses Express, Better Auth, Drizzle ORM, and PostgreSQL.

The web application is a Next.js starter application that consumes shared UI components.

See the [Architecture overview](docs/architecture/overview.md) for more information.

## Documentation

Technical documentation is available in the [`docs/`](docs/README.md) directory.

Start with:

- [Architecture](docs/architecture/overview.md)
- [Development setup](docs/development/setup.md)
- [Environment configuration](docs/development/environment.md)
- [Authentication](docs/backend/authentication.md)
- [Database](docs/backend/database.md)
- [Infrastructure](docs/infrastructure/docker.md)
- [Testing](docs/testing/strategy.md)

## Project status

Veyra is an evolving project. Documentation describes the implementation available in the repository and identifies planned components separately.

## License

Veyra is distributed under the MIT License. See [LICENSE](LICENSE).
