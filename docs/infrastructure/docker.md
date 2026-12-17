# Local Infrastructure

## Overview

Veyra uses Docker Compose to run local infrastructure dependencies.

The configuration is defined in the repository root:

```text
compose.yml
```

The Compose project name is:

```text
veyra
```

## Services

The current Compose file defines the following services.

| Service       | Image                           | Purpose                              |
| ------------- | ------------------------------- | ------------------------------------ |
| `postgres`    | `postgres:17-alpine`            | Relational database.                 |
| `redis`       | `redis:7-alpine`                | In-memory data store.                |
| `storage`     | `rustfs/rustfs:latest`          | S3-compatible object storage.        |
| `rustfs-init` | `amazon/aws-cli:latest`         | Creates the initial storage buckets. |
| `livekit`     | `livekit/livekit-server:latest` | Real-time media server.              |

## Start the infrastructure

```bash
docker compose up -d
```

Build or recreate containers:

```bash
docker compose up --build -d
```

Check container status:

```bash
docker compose ps
```

## PostgreSQL

PostgreSQL uses version 17 Alpine.

The container name is:

```text
veyra-postgres
```

The host port is bound to loopback:

```text
127.0.0.1:5433 -> 5432
```

The database name, user, and password are configured through environment variables.

PostgreSQL data is stored in the named volume:

```text
postgres-data
```

## Redis

Redis uses version 7 Alpine.

The container name is:

```text
veyra-redis
```

The host port is:

```text
127.0.0.1:6379
```

Redis is configured with append-only persistence and periodic snapshots.

Its data is stored in the named volume:

```text
redis-data
```

## RustFS

RustFS provides S3-compatible object storage.

The Compose configuration exposes:

| Port   | Purpose           |
| ------ | ----------------- |
| `9000` | S3-compatible API |
| `9001` | Web console       |

Both ports are bound to loopback.

The storage service uses the named volume:

```text
storage-data
```

## RustFS initialization

The `rustfs-init` container waits until the storage API is available.

It creates the following buckets if they do not already exist:

- `veyra-assets`
- `veyra-recordings`

The initialization container is configured to run once and then exit.

## LiveKit

LiveKit uses the configuration file:

```text
infrastructure/livekit/livekit.yml
```

It depends on Redis being healthy before starting.

See [LiveKit](livekit.md).

## Networks

The services use the Docker bridge network:

```text
veyra-network
```

Services can communicate with one another using their Compose service names, for example:

```text
redis:6379
```

## Stop the infrastructure

Stop containers without deleting their data:

```bash
docker compose down
```

Stop containers and remove the named volumes:

```bash
docker compose down -v
```

> **Data persistence:** the current Compose configuration defines named volumes for PostgreSQL, Redis, and RustFS. Therefore, data is retained when containers are removed with `docker compose down`. The `-v` option removes these volumes and their data.

## Logs

Inspect all service logs:

```bash
docker compose logs -f
```

Inspect a single service:

```bash
docker compose logs -f postgres
docker compose logs -f redis
docker compose logs -f storage
docker compose logs -f livekit
```

## Security notes

The current configuration is intended for local development.

Before production use:

- Replace development credentials.
- Pin container image versions.
- Review network exposure.
- Configure persistent storage and backups.
- Configure TLS and secure service endpoints.
- Review health checks and restart policies.
