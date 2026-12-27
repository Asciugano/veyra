import { beforeEach, describe, expect, it, vi } from "vitest"
import type { NextFunction, Request, Response } from "express"
import { UserRole } from "@workspace/types"

const mocks = vi.hoisted(() => ({
  verifyToken: vi.fn(),
  jwtRequireRole: vi.fn(),
}))

vi.mock("@workspace/jwt", () => ({
  verifyToken: mocks.verifyToken,
  requireRole: mocks.jwtRequireRole,
}))

import {
  requiredAuth,
  requireRole,
} from "../../../src/middlewares/auth.middleware.ts"

function createResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  }

  response.status.mockReturnValue(response)

  return response as unknown as Response
}

function createRequest(auth?: unknown) {
  return { auth } as unknown as Request
}

describe("Auth middleware", () => {
  let response: Response
  let next: NextFunction

  beforeEach(() => {
    vi.clearAllMocks()

    response = createResponse()
    next = vi.fn()
  })

  describe("requiredAuth", () => {
    it("should return 401 when req.auth is missing", async () => {
      const request = createRequest()

      await requiredAuth(request, response, next)

      expect(response.status).toHaveBeenCalledWith(401)
      expect(response.json).toHaveBeenCalledWith({
        message: "Please sign in",
      })
      expect(mocks.verifyToken).not.toHaveBeenCalled()
      expect(next).not.toHaveBeenCalled()
    })

    it("should return 401 when authToken is missing", async () => {
      const request = createRequest({ userId: "user-1" })

      await requiredAuth(request, response, next)

      expect(response.status).toHaveBeenCalledWith(401)
      expect(response.json).toHaveBeenCalledWith({
        message: "Please sign in",
      })
      expect(mocks.verifyToken).not.toHaveBeenCalled()
      expect(next).not.toHaveBeenCalled()
    })

    it("should verify the token and continue", async () => {
      const authToken = "valid-token"
      const request = createRequest({ authToken })

      const authContext = {
        userId: "user-1",
        userRole: UserRole.USER,
        authToken,
      }

      mocks.verifyToken.mockResolvedValue(authContext)

      await requiredAuth(request, response, next)

      expect(mocks.verifyToken).toHaveBeenCalledOnce()
      expect(mocks.verifyToken).toHaveBeenCalledWith(authToken)
      expect(request.auth).toEqual(authContext)
      expect(next).toHaveBeenCalledOnce()
      expect(response.status).not.toHaveBeenCalled()
    })

    it("should return 401 when the token is invalid", async () => {
      const request = createRequest({ authToken: "invalid-token" })

      mocks.verifyToken.mockRejectedValue(
        new Error("Invalid authentication token")
      )

      await requiredAuth(request, response, next)

      expect(mocks.verifyToken).toHaveBeenCalledWith("invalid-token")
      expect(response.status).toHaveBeenCalledWith(401)
      expect(response.json).toHaveBeenCalledWith({
        message: "Invalid token",
      })
      expect(next).not.toHaveBeenCalled()
    })
  })

  describe("requireRole", () => {
    it("should continue when the user has an allowed role", () => {
      const auth = {
        userId: "user-1",
        userRole: UserRole.ADMIN,
        authToken: "valid-token",
      }

      const request = createRequest(auth)

      mocks.jwtRequireRole.mockReturnValue(true)

      const middleware = requireRole(UserRole.ADMIN)

      middleware(request, response, next)

      expect(mocks.jwtRequireRole).toHaveBeenCalledOnce()
      expect(mocks.jwtRequireRole).toHaveBeenCalledWith(auth, UserRole.ADMIN)
      expect(next).toHaveBeenCalledOnce()
      expect(response.status).not.toHaveBeenCalled()
    })

    it("should return 403 when the user does not have an allowed role", () => {
      const auth = {
        userId: "user-1",
        userRole: UserRole.USER,
        authToken: "valid-token",
      }

      const request = createRequest(auth)

      mocks.jwtRequireRole.mockReturnValue(false)

      const middleware = requireRole(UserRole.ADMIN)

      middleware(request, response, next)

      expect(response.status).toHaveBeenCalledWith(403)
      expect(response.json).toHaveBeenCalledWith({
        message: "You don't have permission to perform this action",
      })
      expect(next).not.toHaveBeenCalled()
    })

    it("should pass all allowed roles to jwtRequireRole", () => {
      const auth = {
        userId: "user-1",
        userRole: UserRole.USER,
        authToken: "valid-token",
      }

      const request = createRequest(auth)

      mocks.jwtRequireRole.mockReturnValue(true)

      const middleware = requireRole(UserRole.ADMIN, UserRole.USER)

      middleware(request, response, next)

      expect(mocks.jwtRequireRole).toHaveBeenCalledWith(
        auth,
        UserRole.ADMIN,
        UserRole.USER
      )
      expect(next).toHaveBeenCalledOnce()
    })

    it("should return 403 when req.auth is missing", () => {
      const request = createRequest()

      mocks.jwtRequireRole.mockReturnValue(false)

      const middleware = requireRole(UserRole.ADMIN)

      middleware(request, response, next)

      expect(mocks.jwtRequireRole).toHaveBeenCalledWith(
        undefined,
        UserRole.ADMIN
      )
      expect(response.status).toHaveBeenCalledWith(403)
      expect(next).not.toHaveBeenCalled()
    })
  })
})
