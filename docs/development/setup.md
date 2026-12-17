# Development Setup

## Prerequisites

Before working on Veyra, install:

- Node.js `>=20.9.0`.
- pnpm `11.25.0`, as declared in the root `package.json`.
- Docker Engine.
- Docker Compose.

Check the installed versions:

```bash
node --version
pnpm --version
docker --version
docker compose version
```

## Clone the repository

```bash
git clone https://github.com/Asciugano/veyra.git
cd veyra
```

## Install dependencies

Install all workspace dependencies:

```bash
pnpm install
```

The repository uses pnpm workspaces. Turborepo runs tasks across applications and packages.

## Configure environment variables

The repository does not currently include committed environment example files.

Create local environment files for the services that require them. See [Environment configuration](environment.md).

Never commit credentials or local secrets.

## Start infrastructure

Start the local containers:

```bash
docker compose up -d
```

Check container status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f
```

See [Docker Compose](../infrastructure/docker.md) for service details.

## Start the authentication service

Configure the required environment variables, then run:

```bash
pnpm --filter auth dev
```

The application uses port `8001` by default.

## Start the web application

In another terminal:

```bash
pnpm --filter web dev
```

Next.js uses its default development port unless another port is configured.

## Verify the authentication service

```bash
curl http://localhost:8001/api/health
```

A successful response contains:

```json
{
  "status": "OK",
  "uptime": 1.23,
  "timestamp": "2026-01-01T00:00:00.000Z"
}
```

The uptime value and timestamp are generated at runtime.

## Run project checks

From the repository root:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Run authentication tests:

```bash
pnpm --filter auth test
```

See [Available commands](commands.md) and [Testing strategy](../testing/strategy.md).

## Troubleshooting

If a command fails:

1. Verify the Node.js and pnpm versions.
2. Run `pnpm install` again after dependency changes.
3. Check that the required environment variables are defined.
4. Check that PostgreSQL and Redis containers are healthy.
5. Inspect the application or container logs.

See [Troubleshooting](../operations/troubleshooting.md).
