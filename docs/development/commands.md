# Development Commands

Run monorepo commands from the repository root unless stated otherwise.

## Dependency management

Install dependencies:

```bash
pnpm install
```

Add a dependency to a specific workspace:

```bash
pnpm --filter auth add package-name
```

Add a development dependency:

```bash
pnpm --filter auth add -D package-name
```

## Root commands

The root `package.json` defines:

| Command          | Description                                                  |
| ---------------- | ------------------------------------------------------------ |
| `pnpm build`     | Build workspace applications and packages through Turborepo. |
| `pnpm dev`       | Start development tasks configured in the workspace.         |
| `pnpm lint`      | Run lint tasks.                                              |
| `pnpm format`    | Run formatting tasks.                                        |
| `pnpm typecheck` | Run TypeScript checks.                                       |

## Turborepo commands

The repository configures the following task names:

```bash
pnpm turbo build
pnpm turbo dev
pnpm turbo lint
pnpm turbo format
pnpm turbo typecheck
```

Testing tasks:

```bash
pnpm turbo test
pnpm turbo test:unit
pnpm turbo test:integration
pnpm turbo test:watch
pnpm turbo test:coverage
```

Database tasks:

```bash
pnpm turbo db:generate
pnpm turbo db:migrate
pnpm turbo db:push
pnpm turbo db:studio
```

A task runs only in workspaces that define the corresponding script.

## Authentication service

Run the development server:

```bash
pnpm --filter auth dev
```

Run checks:

```bash
pnpm --filter auth lint
pnpm --filter auth typecheck
```

Run tests:

```bash
pnpm --filter auth test
pnpm --filter auth test:unit
pnpm --filter auth test:integration
pnpm --filter auth test:watch
pnpm --filter auth test:coverage
```

## Web application

Run the Next.js development server:

```bash
pnpm --filter web dev
```

Build the application:

```bash
pnpm --filter web build
```

Run checks:

```bash
pnpm --filter web lint
pnpm --filter web typecheck
```

## Database commands

Run Drizzle commands in the database workspace:

```bash
pnpm --filter @workspace/db-auth db:generate
pnpm --filter @workspace/db-auth db:migrate
pnpm --filter @workspace/db-auth db:push
pnpm --filter @workspace/db-auth db:studio
```

Make sure `DATABASE_URL` is available in the environment before running database commands.

- `db:generate` generates migration files from schema changes.
- `db:migrate` applies migrations.
- `db:push` synchronizes the schema directly with the database.
- `db:studio` starts Drizzle Studio.

Prefer generated migrations and `db:migrate` when tracking schema changes in version control.

## Docker Compose

Start infrastructure:

```bash
docker compose up -d
```

Stop containers:

```bash
docker compose down
```

Stop containers and remove named volumes:

```bash
docker compose down -v
```

Inspect services:

```bash
docker compose ps
docker compose logs -f
docker compose logs -f postgres
docker compose logs -f redis
docker compose logs -f livekit
```

See [Docker Compose](../infrastructure/docker.md).
