# LiveKit

## Overview

Veyra includes LiveKit as its real-time media server.

LiveKit is an open-source WebRTC platform designed for real-time audio, video, and data communication.

The current repository configures LiveKit through Docker Compose.

## Configuration file

The configuration is stored in:

```text
infrastructure/livekit/livekit.yml
```

The current configuration defines:

| Setting       | Value         |
| ------------- | ------------- |
| Main port     | `7880`        |
| RTC TCP port  | `7881`        |
| RTC UDP range | `50000-50100` |
| Redis address | `redis:6379`  |
| Log level     | `info`        |

The external IP option is currently disabled.

## Docker Compose integration

The LiveKit container:

- Uses the `livekit/livekit-server:latest` image.
- Loads the configuration from `infrastructure/livekit/livekit.yml`.
- Depends on Redis being healthy.
- Joins the `veyra-network` Docker network.

The Compose configuration exposes:

| Port          | Protocol | Purpose                    |
| ------------- | -------- | -------------------------- |
| `7880`        | TCP      | LiveKit HTTP/API endpoint. |
| `7881`        | TCP      | RTC TCP transport.         |
| `50000-50100` | UDP      | RTC media traffic.         |

## Redis dependency

The LiveKit configuration points to:

```text
redis:6379
```

This uses the Docker Compose service name rather than the host machine address.

## Development credentials

The current LiveKit configuration contains a development API key and secret.

These credentials must not be used in production.

Use secure credentials and a suitable secret-management mechanism before exposing LiveKit outside a local development environment.

## Current integration status

The repository contains the LiveKit server configuration and Compose service.

The following application-level workflows are not yet implemented as complete Veyra features:

- Meeting creation and lifecycle management.
- LiveKit room provisioning from the backend.
- Secure participant token generation.
- Participant authorization.
- Frontend connection to LiveKit.
- Meeting moderation and participant controls.
- Recording orchestration.

## Future integration

A complete integration will need a backend-controlled workflow:

1. An authenticated user requests a meeting operation.
2. The backend verifies the user's permissions.
3. The backend creates or retrieves the corresponding LiveKit room.
4. The backend generates a participant token with restricted permissions.
5. The client connects to LiveKit using the issued token.

The backend must never expose the LiveKit API secret to browser clients.
