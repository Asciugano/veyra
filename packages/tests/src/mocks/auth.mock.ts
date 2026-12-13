import type { AuthContext } from "@workspace/types"
import { vi } from "vitest"

export function createMockAuth(overrides = {}): AuthContext {
  return {
    userId: "test-user-id",
    userRole: "USER",
    ...overrides,
  }
}

export function createMockAuthMiddleware() {
  return vi.fn((_, res, next) => {
    res.locals.auth = createMockAuth()
    next()
  })
}
