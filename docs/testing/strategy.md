# Testing Strategy

## Overview

Veyra uses Vitest for automated tests.

The authentication service contains unit and integration tests.

Shared testing utilities are provided by:

```text
packages/tests
```

## Test types

### Unit tests

Unit tests verify individual components in isolation.

Examples include:

- Middleware behavior.
- HTTP health endpoint behavior.
- CORS configuration.
- Repository behavior with mocked dependencies.
- Service behavior with test repositories.

Unit tests should avoid unnecessary external dependencies.

### Integration tests

Integration tests verify interactions between application components and external dependencies.

The authentication integration tests use:

- Express.
- Supertest.
- PostgreSQL.
- Drizzle ORM.
- Better Auth.

The test suite covers authentication, sessions, user management, and profiles.

## Test organization

Authentication tests are located in:

```text
apps/auth/tests/
├── unit/
├── integration/
├── setup/
├── setup.ts
└── vitest.config.ts
```

Test files use the `*.test.ts` naming convention.

## Shared configuration

The shared Vitest configuration is located in:

```text
packages/tests/src/config/
```

The base configuration defines:

- Explicit Vitest globals behavior.
- Test file inclusion and exclusion patterns.
- Mock cleanup behavior.
- V8 coverage.
- Text and HTML coverage reporters.

The backend configuration uses the Node.js environment.

The frontend configuration uses jsdom.

## Running tests

Run all authentication tests:

```bash
pnpm --filter auth test
```

Run only unit tests:

```bash
pnpm --filter auth test:unit
```

Run only integration tests:

```bash
pnpm --filter auth test:integration
```

Run tests in watch mode:

```bash
pnpm --filter auth test:watch
```

Generate a coverage report:

```bash
pnpm --filter auth test:coverage
```

## Integration database lifecycle

The authentication test setup creates a temporary PostgreSQL database.

The lifecycle is:

1. Load `apps/auth/tests/.env.test`.
2. Read the PostgreSQL connection string.
3. Connect to the administrative database.
4. Create a database with a `veyra_test_` prefix.
5. Apply migrations from `packages/db/auth/drizzle`.
6. Provide the temporary database URL to the test project.
7. Run the integration tests.
8. Drop the temporary database during cleanup.

The PostgreSQL user must be allowed to create and drop databases.

## Test isolation

Integration tests should use unique test data.

The shared test helpers include:

- `createTestId()`
- `createTestDate()`
- `createTestFile()`
- `createTestRequest()`
- `createPSQLTestDatabase()`

Use isolated test records and clean up resources when necessary.

## Coverage

Coverage is collected with the V8 provider.

The configured reporters are:

- Text.
- HTML.

The coverage configuration excludes test files and generated code.

Coverage is a quality indicator, not a substitute for meaningful assertions.

## Guidelines

- Test success and failure cases.
- Test authentication and authorization separately.
- Verify database side effects in integration tests.
- Avoid relying on test execution order.
- Use unique data for integration tests.
- Keep unit tests independent from PostgreSQL when possible.
- Add regression tests when fixing bugs.
