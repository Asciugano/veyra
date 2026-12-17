# Contributing to Veyra

Thank you for your interest in contributing to Veyra.

This document describes the basic workflow for contributing code and documentation.

## Development setup

Follow the [Development Setup](docs/development/setup.md) guide before making changes.

Install dependencies:

```bash
pnpm install
```

## Repository organization

Veyra is a pnpm monorepo managed by Turborepo.

- Applications belong in `apps/`.
- Shared packages belong in `packages/`.
- Infrastructure configuration belongs in `infrastructure/`.
- Technical documentation belongs in `docs/`.

Keep application-specific logic inside the owning application.

Move reusable code into shared packages only when it has a clear shared responsibility.

## Development guidelines

- Use TypeScript.
- Follow the existing project structure.
- Keep responsibilities separated.
- Prefer explicit interfaces and types.
- Avoid unnecessary dependencies.
- Do not commit generated build output.
- Do not commit secrets or local environment files.
- Add tests for new behavior and bug fixes.
- Update documentation when behavior changes.

## Code quality

Before submitting a change, run the relevant checks:

```bash
pnpm lint
pnpm typecheck
pnpm build
```

For authentication changes, run:

```bash
pnpm --filter auth test
```

Run integration tests when the change affects database behavior or HTTP workflows.

## Database changes

When modifying the database schema:

1. Update the relevant Drizzle schema.
2. Generate a migration.
3. Review the generated SQL.
4. Test the migration.
5. Commit the schema and migration together.
6. Update the database documentation if necessary.

## Documentation changes

Documentation should:

- Reflect the actual implementation.
- Distinguish implemented features from planned work.
- Use clear technical language.
- Include commands that match the repository scripts.
- Use relative links between Markdown files.

## Pull requests

A pull request should include:

- A clear description of the change.
- The reason for the change.
- Relevant tests.
- Database migration details, if applicable.
- Documentation updates, if applicable.

Keep changes focused and avoid mixing unrelated refactoring with feature work.
