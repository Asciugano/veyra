import express from "express"
import request from "supertest"
import { beforeEach, describe, expect, it, vi } from "vitest"

const { verifyTokenMock, jwtRequireRoleMock } = vi.hoisted(() => ({
  verifyTokenMock: vi.fn(),
  jwtRequireRoleMock: vi.fn(),
}))

vi.mock("@workspace/jwt", () => ({
  verifyToken: verifyTokenMock,
  requireRole: jwtRequireRoleMock,
}))

import {
  getAuthToken,
  requireRole,
} from "../../../src/middlewares/auth.middleware.ts"

function createApp() {
  const app = express()

  app.get("/protected", getAuthToken, (_req, res) => {
    res.json({ message: "OK" })
  })

  return app
}

function createRoleApp() {
  const app = express()

  app.use((req, _res, next) => {
    req.auth = {
      userId: "user-1",
      userRole: "USER",
      authToken: null,
    }

    next()
  })

  app.get("/admin", requireRole("ADMIN"), (_req, res) => {
    res.json({ message: "OK" })
  })

  return app
}

describe("Auth middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks()

    vi.stubEnv("AUTH_SERVICE_URL", "http://localhost:8001")

    vi.stubGlobal("fetch", vi.fn())
  })

  describe("getAuthToken", () => {
    it("should return 401 when cookie is missing", async () => {
      const response = await request(createApp()).get("/protected")

      expect(response.status).toBe(401)
      expect(fetch).not.toHaveBeenCalled()
    })

    it("should return 401 when auth service rejects the session", async () => {
      vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 401 }))

      const response = await request(createApp())
        .get("/protected")
        .set("Cookie", "session=test")

      expect(response.status).toBe(401)
      expect(response.body.message).toBe("Please sign-in")
    })

    it("should return 503 when auth service is unavailable", async () => {
      vi.mocked(fetch).mockRejectedValue(new Error("Connection refused"))

      const response = await request(createApp())
        .get("/protected")
        .set("Cookie", "session=test")

      expect(response.status).toBe(503)
      expect(response.body.message).toBe("Authentication service unavailable")
    })

    it("should return 401 when token is invalid", async () => {
      vi.mocked(fetch).mockResolvedValue(Response.json("invalid-token"))

      verifyTokenMock.mockRejectedValue(new Error("Invalid token"))

      const response = await request(createApp())
        .get("/protected")
        .set("Cookie", "session=test")

      expect(response.status).toBe(401)
      expect(response.body.message).toBe("Invalid authentication token")
    })

    it("should call next when token is valid", async () => {
      vi.mocked(fetch).mockResolvedValue(Response.json("valid-token"))

      verifyTokenMock.mockResolvedValue({
        userId: "user-1",
        userRole: "USER",
      })

      const response = await request(createApp())
        .get("/protected")
        .set("Cookie", "session=test")

      expect(response.status).toBe(200)
      expect(response.body.message).toBe("OK")

      expect(verifyTokenMock).toHaveBeenCalledWith("valid-token")
    })
  })

  describe("requireRole", () => {
    it("should return 403 when role is not allowed", async () => {
      jwtRequireRoleMock.mockReturnValue(false)

      const response = await request(createRoleApp()).get("/admin")

      expect(response.status).toBe(403)
    })

    it("should call next when role is allowed", async () => {
      jwtRequireRoleMock.mockReturnValue(true)

      const response = await request(createRoleApp()).get("/admin")

      expect(response.status).toBe(200)
      expect(response.body.message).toBe("OK")
    })
  })
})
