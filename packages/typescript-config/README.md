# @workspace/typescript-config

Shared TypeScript configuration presets for the Veyra monorepo.

**Path:** `packages/typescript-config`

## Purpose

This package centralizes TypeScript compiler settings to keep applications and shared packages consistent.

## Available configurations

| Configuration | File                 | Purpose                                 |
| ------------- | -------------------- | --------------------------------------- |
| Base          | `base.json`          | Shared strict TypeScript settings.      |
| React library | `react-library.json` | Configuration for React libraries.      |
| Next.js       | `nextjs.json`        | Configuration for Next.js applications. |

## Base configuration

The base configuration includes strict type checking and modern module settings.

Notable options include:

- `strict`
- `noUncheckedIndexedAccess`
- `verbatimModuleSyntax`
- `exactOptionalPropertyTypes`
- `noImplicitOverride`
- `noImplicitReturns`
- `noFallthroughCasesInSwitch`
- `useUnknownInCatchVariables`

The base configuration uses NodeNext module resolution and an ES2022 target.

## Usage

Extend the appropriate configuration from a workspace `tsconfig.json`.

For example:

```json
{
  "extends": "@workspace/typescript-config/base.json"
}
```

React libraries and Next.js applications should use their corresponding specialized presets.

## Maintenance

Changes to shared compiler settings can affect multiple workspaces.

Run the relevant type checks across the monorepo after modifying these presets.
