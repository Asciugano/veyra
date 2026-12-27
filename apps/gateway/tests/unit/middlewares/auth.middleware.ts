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

  app.get("/protected", getAuthToken, (req, res) => {
    res.json({ auth: req.auth })
  })

  app.get("/admin", getAuthToken, requireRole("ADMIN"), (_req, res) => {
    res.json({ message: "OK" })
  })

  return app
}

describe("getAuthToken", () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    vi.unstubAllGlobals()
    vi.stubGlobal("fetch", vi.fn())
    verifyTokenMock.mockReset()
    jwtRequireRoleMock.mockReset()
  })

  it("should return 401 when cookie is missing", async () => {
    const response = await request(createApp()).get("/protected")

    expect(response.status).toBe(401)
    expect(response.body).toEqual({ message: "Unauthorized" })
    expect(fetch).not.toHaveBeenCalled()
  })

  it("should return 401 when auth service rejects the session", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 401 }))

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=invalid")

    expect(response.status).toBe(401)
    expect(response.body.message).toBe("Please sign-in")
  })

  it("should return 401 when auth service returns 403", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 403 }))

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=invalid")

    expect(response.status).toBe(401)
  })

  it("should return 503 when auth service returns an unexpected status", async () => {
    vi.mocked(fetch).mockResolvedValue(new Response(null, { status: 500 }))

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(503)
    expect(response.body.message).toBe("Authentication service unavailable")
  })

  it("should return 503 when fetch throws", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("Connection refused"))

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(503)
  })

  it("should return 401 when token is not a string", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify({ token: "invalid" }), {
        status: 200,
      })
    )

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(401)
    expect(response.body.message).toBe("Invalid authentication token")
  })

  it("should return 401 when token is empty", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify("  "), { status: 200 })
    )

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(401)
  })

  it("should return 401 when JWT verification fails", async () => {
    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify("invalid-token"), {
        status: 200,
      })
    )

    verifyTokenMock.mockRejectedValue(new Error("Invalid JWT"))

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(401)
    expect(response.body.message).toBe("Invalid authentication token")
  })

  it("should authenticate a valid token", async () => {
    const auth = {
      userId: "user-1",
      userRole: "USER",
      authToken: "valid-token",
    }

    vi.mocked(fetch).mockResolvedValue(
      new Response(JSON.stringify("valid-token"), {
        status: 200,
      })
    )

    verifyTokenMock.mockResolvedValue(auth)

    const response = await request(createApp())
      .get("/protected")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(200)
    expect(response.body.auth).toEqual(auth)

    expect(fetch).toHaveBeenCalledWith(
      `${process.env["AUTH_SERVICE_URL"]}/api/auth/token`,
      expect.objectContaining({
        method: "GET",
        headers: { cookie: "session=valid" },
      })
    )

    expect(verifyTokenMock).toHaveBeenCalledWith("valid-token")
  })
})

describe("requireRole", () => {
  beforeEach(() => {
    jwtRequireRoleMock.mockReset()
  })

  it("should return 403 when role is not allowed", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify("valid-token"), { status: 200 })
        )
    )

    verifyTokenMock.mockResolvedValue({
      userId: "user-1",
      userRole: "USER",
      authToken: "valid-token",
    })

    jwtRequireRoleMock.mockReturnValue(false)

    const response = await request(createApp())
      .get("/admin")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(403)
    expect(response.body.message).toBe(
      "You don't have permission to perform this action"
    )
  })

  it("should call next when role is allowed", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(JSON.stringify("valid-token"), { status: 200 })
        )
    )

    verifyTokenMock.mockResolvedValue({
      userId: "admin-1",
      userRole: "ADMIN",
      authToken: "valid-token",
    })

    jwtRequireRoleMock.mockReturnValue(true)

    const response = await request(createApp())
      .get("/admin")
      .set("Cookie", "session=valid")

    expect(response.status).toBe(200)
    expect(response.body).toEqual({ message: "OK" })
    expect(jwtRequireRoleMock).toHaveBeenCalledWith(
      expect.objectContaining({ userId: "admin-1" }),
      "ADMIN"
    )
  })
})
