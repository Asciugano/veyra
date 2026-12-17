# Logging

## Overview

Veyra uses Pino for structured application logging.

The shared logger implementation is located in:

```text
packages/logger
```

The package exports:

- `createLogger()`
- `createHttpLogger()`

## Application logger

Create a logger by specifying the service name:

```ts
import { createLogger } from "@workspace/logger"

const logger = createLogger({
  service: "auth-service",
})
```

The logger includes:

- Service name.
- Configurable log level.
- ISO timestamp.
- Structured log fields.
- Sensitive-field redaction.

## Log level

The log level is controlled by:

```text
LOG_LEVEL
```

If the variable is not defined, the default level is `info`.

## HTTP logger

The HTTP logger uses `pino-http`.

Example:

```ts
import { createHttpLogger, createLogger } from "@workspace/logger"

const logger = createLogger({
  service: "auth-service",
})

app.use(createHttpLogger({ logger }))
```

The HTTP logger records request and response information.

The request serializer includes:

- Request ID.
- HTTP method.
- URL.
- Remote address.

The response serializer includes the status code.

## Request IDs

The HTTP logger checks the incoming `x-request-id` header.

A supplied ID is accepted only when it contains between 1 and 64 alphanumeric characters.

If the header is missing or invalid, a UUID is generated.

## Log severity

The HTTP logger selects the log level based on the response:

| Condition                        | Level   |
| -------------------------------- | ------- |
| Request error or status `>= 500` | `error` |
| Status `>= 400`                  | `warn`  |
| Other responses                  | `info`  |

## Sensitive data

The shared logger redacts configured fields, including:

- Authorization headers.
- Cookie headers.
- Set-Cookie response headers.
- Password fields.
- Token fields.
- Access tokens.
- Refresh tokens.

Do not log passwords, session cookies, API secrets, or other credentials manually.

## Guidelines

- Use structured log objects.
- Include useful context when logging errors.
- Avoid logging sensitive user data.
- Use the appropriate severity.
- Keep request IDs available for tracing requests across future services.
