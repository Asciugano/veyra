# Web Application

## Overview

The Veyra web application is located in:

```text
apps/web
```

It uses Next.js, React, and TypeScript.

The application currently contains an initial scaffold. The home page displays a starter message and a shared UI button.

It is not yet a complete meeting or collaboration interface.

## Technology stack

- Next.js
- React
- TypeScript
- Tailwind CSS
- `next-themes`
- `@workspace/ui`

## Application structure

The current structure includes:

```text
apps/web/
├── app/
│   ├── favicon.ico
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   └── theme-provider.tsx
├── hooks/
├── lib/
├── next.config.ts
├── package.json
└── tsconfig.json
```

The `app/` directory uses the Next.js App Router.

## Root layout

The root layout:

- Imports the shared UI stylesheet.
- Configures Geist and Geist Mono fonts.
- Wraps the application in the theme provider.
- Sets the document language to English.

## Theme support

The theme provider uses `next-themes`.

It currently enables system theme detection and uses the `class` attribute to apply the selected theme.

## Shared UI

The application imports shared components from `@workspace/ui`.

Example:

```tsx
import { Button } from "@workspace/ui/components/button"
```

The shared package is configured as a transpiled package in `next.config.ts`.

See the `@workspace/ui` package for shared component implementation.

## Development

Start the application:

```bash
pnpm --filter web dev
```

Build it:

```bash
pnpm --filter web build
```

Run checks:

```bash
pnpm --filter web lint
pnpm --filter web typecheck
```

## Planned frontend areas

The following areas are future work and are not implemented as complete workflows:

- Authentication screens and session handling.
- Meeting creation and joining.
- Participant interfaces.
- Audio and video controls.
- Chat.
- User settings.
- Administration interfaces.

New features should reuse shared UI components where appropriate.
