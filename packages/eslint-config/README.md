# @workspace/eslint-config

Shared ESLint configurations for the Veyra monorepo.

**Path:** `packages/eslint-config`

## Purpose

This package centralizes linting rules so that applications and shared packages can use consistent code-quality settings.

## Available exports

The package currently exposes:

| Export                                    | File                |
| ----------------------------------------- | ------------------- |
| `@workspace/eslint-config/base`           | `base.js`           |
| `@workspace/eslint-config/next-js`        | `next.js`           |
| `@workspace/eslint-config/react-internal` | `react-internal.js` |

## Usage

Import the configuration required by the application or package in its ESLint configuration file.

Use the base configuration for general workspace code and the specialized configurations for Next.js or React-related code.

## Maintenance

When changing shared linting rules:

1. Review the impact on all consuming workspaces.
2. Run ESLint in the affected applications and packages.
3. Update this document if exports or responsibilities change.
