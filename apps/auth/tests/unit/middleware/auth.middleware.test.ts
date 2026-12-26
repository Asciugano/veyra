import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Request, Response, NextFunction } from "express"
import { UserRole } from "@workspace/types"

const { getSession } = vi.hoisted(() => ({
  getSession: vi.fn(),
}))

vi.mock("../../../src/lib/auth", () => ({
  auth: {
    api: {
      getSession,
    },
  },
}))

import { requireAuth } from "../../../src/middlewares/auth.middleware.js"

function createMocks() {
  const req = {
    headers: {},
    log: {
      error: vi.fn(),
    },
  } as unknown as Request

  const res = {
    status: vi.fn().mockReturnThis(),
    json: vi.fn().mockReturnThis(),
  } as unknown as Response

  const next = vi.fn() as NextFunction

  return { req, res, next }
}

describe("requireAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("sets the auth context for an authenticated user", async () => {
    const { req, res, next } = createMocks()

    getSession.mockResolvedValue({
      user: {
        id: "user-123",
        role: UserRole.USER,
      },
      session: {
        token: "session-token-123",
      },
    })

    await requireAuth(req, res, next)

    expect(req.auth).toEqual({
      userId: "user-123",
      userRole: UserRole.USER,
      authToken: "session-token-123",
    })

    expect(next).toHaveBeenCalledOnce()
    expect(res.status).not.toHaveBeenCalled()
  })

  it("returns 401 when there is no session", async () => {
    const { req, res, next } = createMocks()

    getSession.mockResolvedValue(null)

    await requireAuth(req, res, next)

    expect(res.status).toHaveBeenCalledWith(401)

    expect(res.json).toHaveBeenCalledWith({
      message: "You need to sign-in",
    })

    expect(next).not.toHaveBeenCalled()
  })

  it("forwards errors to the error handler", async () => {
    const { req, res, next } = createMocks()
    const error = new Error("Session error")

    getSession.mockRejectedValue(error)

    await requireAuth(req, res, next)

    expect(req.log.error).toHaveBeenCalledWith(error)
    expect(next).toHaveBeenCalledWith(error)
    expect(res.status).not.toHaveBeenCalled()
  })

  it("uses USER as default role when the session role is missing", async () => {
    const { req, res, next } = createMocks()

    getSession.mockResolvedValue({
      user: {
        id: "user-123",
        role: null,
      },
      session: {
        token: "session-token-123",
      },
    })

    await requireAuth(req, res, next)

    expect(req.auth).toEqual({
      userId: "user-123",
      userRole: UserRole.USER,
      authToken: "session-token-123",
    })

    expect(next).toHaveBeenCalledOnce()
    expect(res.status).not.toHaveBeenCalled()
  })
})
