# Veyra

**Veyra** is a meeting platform designed to provide a reliable and flexible environment for online communication.

The project follows a microservices architecture and is organized as a TypeScript monorepo.

## Project goals

Veyra aims to provide:

- User authentication and account management.
- Meeting creation and management.
- Real-time audio and video communication.
- A scalable backend architecture.
- Self-hosted media infrastructure.

Some of these capabilities are still under development.

## Technology stack

| Technology  | Purpose                     |
| ----------- | --------------------------- |
| Node.js     | Runtime                     |
| TypeScript  | Programming language        |
| pnpm        | Package manager             |
| Turborepo   | Monorepo task orchestration |
| Express     | Backend framework           |
| Better Auth | Authentication              |
| PostgreSQL  | Relational database         |
| Drizzle ORM | Database access             |
| Redis       | In-memory data store        |
| Vitest      | Testing                     |

## Repository structure

```text
veyra/
├── apps/
│   ├── auth/                                # Authentication service
│   └── web/                                 # Web application
├── packages/
│   ├── db/
│   │   └── auth/                            # Authentication database package
│   ├── logger/                              # Shared logging utilities
│   ├── tests/                               # Shared testing utilities
│   ├── types/                               # Shared TypeScript types
│   ├── typescript-config/                   # Shared TypeScript configurations
│   ├── eslint-config/                       # Shared eslint configurations
│   └── ui/                                  # Shared UI components
├── docs/                                    # Project documentation
├── compose.yml
├── package.json
├── pnpm-workspace.yaml
├── req.sh                                   # curl with jq
└── turbo.json
```

The repository structure may evolve as new services and packages are introduced.

## Getting started

### Requirements

- Node.js 26+
- pnpm
- Docker Engine
- Docker Compose

### Installation

Clone the repository and install dependencies:

```bash
git clone <repository-url>
cd veyra
pnpm install
```

### Infrastructure

Start the local infrastructure:

```bash
docker compose up --build -d
```

The local environment currently uses PostgreSQL and Redis.

### Environment variables

Each application and package may require its own environment variables.

Refer to the corresponding `.env.example` files and the documentation before starting the services.

Do not commit `.env` files or secrets to the repository.

## Development

Veyra uses Turborepo to orchestrate tasks across the monorepo.

Common commands include:

```bash
pnpm turbo typecheck
pnpm turbo lint
pnpm turbo test
pnpm turbo test:unit
pnpm turbo test:integration
pnpm turbo test:watch
pnpm turbo test:coverage
pnpm turbo db:migrate
pnpm turbo db:generate
pnpm turbo db:push
pnpm turbo db:studio
```

Individual applications and packages may expose additional scripts.

## Testing

The project uses Vitest for automated testing.

The testing strategy includes:

- Unit tests for isolated components.
- Integration tests for interactions with external dependencies, including PostgreSQL.
- Coverage reports to monitor test quality.

## Architecture

Veyra follows a microservices architecture.

Each service is responsible for a specific domain and should expose a well-defined interface.

For more information, see the [architecture documentation](docs/architecture/overview.md).

## Documentation

Project documentation is available in the [`docs/`](docs/README.md) directory.

## Project status

Veyra is under active development.

The authentication service and the initial development infrastructure are being implemented. Meeting management and real-time media capabilities are planned for subsequent development stages.

## License

License information will be added when the project license is defined.
