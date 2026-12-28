import { describe, expect, it, vi } from "vitest"

import type { Request, Response, NextFunction } from "express"

vi.mock("../../../src/middlewares/auth.middleware.ts", () => ({
  requiredAuth: vi.fn((_req: Request, _res: Response, next: NextFunction) =>
    next()
  ),
  requirePartecipant: vi.fn(
    (_req: Request, _res: Response, next: NextFunction) => next()
  ),
  requirePartecipantRole: vi.fn(
    () => (_req: Request, _res: Response, next: NextFunction) => next()
  ),
}))
import router from "../../../src/routes/partecipants.route.ts"

describe("PartecipantsRoutes", () => {
  const routes = router.stack
    .filter((layer) => layer.route)
    .map((layer) => {
      const route = layer.route as unknown as {
        path: string
        methods: Record<string, boolean>
        stack: unknown[]
      }

      return {
        path: route.path,
        methods: route.methods,
        handlers: route.stack.length,
      }
    })

  it("should register GET /", () => {
    expect(routes).toContainEqual({
      path: "/",
      methods: { get: true },
      handlers: 3,
    })
  })

  it("should register GET /:userId", () => {
    expect(routes).toContainEqual({
      path: "/:userId",
      methods: { get: true },
      handlers: 4,
    })
  })

  it("should register POST /", () => {
    expect(routes).toContainEqual({
      path: "/",
      methods: { post: true },
      handlers: 4,
    })
  })

  it("should register DELETE /:userId", () => {
    expect(routes).toContainEqual({
      path: "/:userId",
      methods: { delete: true },
      handlers: 4,
    })
  })

  it("should register PATCH /:userId/role", () => {
    expect(routes).toContainEqual({
      path: "/:userId/role",
      methods: { patch: true },
      handlers: 4,
    })
  })

  it("should register PATCH /:userId/status", () => {
    expect(routes).toContainEqual({
      path: "/:userId/status",
      methods: { patch: true },
      handlers: 4,
    })
  })

  it("should register exactly six routes", () => {
    expect(routes).toHaveLength(6)
  })
})
