import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Request, Response, NextFunction } from "express"

import { UserRole } from "@workspace/types"
import { requireRole } from "../../../src/middlewares/auth.middleware.js"

function createMocks(auth?: Request["auth"]) {
  const req = {
    auth,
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

describe("requireRole", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("allows access when user has the required role", () => {
    const { req, res, next } = createMocks({
      userId: "user-123",
      userRole: UserRole.ADMIN,
      authToken: null,
    })

    const middleware = requireRole(UserRole.ADMIN)

    middleware(req, res, next)

    expect(next).toHaveBeenCalledOnce()
    expect(res.status).not.toHaveBeenCalled()
    expect(res.json).not.toHaveBeenCalled()
  })

  it("rejects access when user does not have the required role", () => {
    const { req, res, next } = createMocks({
      userId: "user-123",
      userRole: UserRole.USER,
      authToken: null,
    })

    const middleware = requireRole(UserRole.ADMIN)

    middleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)

    expect(res.json).toHaveBeenCalledWith({
      message: "You dont' have the permissions for this",
    })

    expect(next).not.toHaveBeenCalled()
  })

  it("rejects access when authentication context is missing", () => {
    const { req, res, next } = createMocks()

    const middleware = requireRole(UserRole.ADMIN)

    middleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(res.json).toHaveBeenCalledOnce()
    expect(next).not.toHaveBeenCalled()
  })

  it("allows access when user has one of the allowed roles", () => {
    const { req, res, next } = createMocks({
      userId: "user-123",
      userRole: UserRole.USER,
      authToken: null,
    })

    const middleware = requireRole(UserRole.ADMIN, UserRole.USER)

    middleware(req, res, next)

    expect(next).toHaveBeenCalledOnce()
    expect(res.status).not.toHaveBeenCalled()
  })

  it("rejects access when none of the allowed roles match", () => {
    const { req, res, next } = createMocks({
      userId: "user-123",
      userRole: UserRole.USER,
      authToken: null,
    })

    const middleware = requireRole()

    middleware(req, res, next)

    expect(res.status).toHaveBeenCalledWith(403)
    expect(next).not.toHaveBeenCalled()
  })
})
