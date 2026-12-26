import express from "express"
import type { Request } from "express"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import request from "supertest"
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest"

interface ProxyRequest extends Request {
  auth?: {
    authToken: string
  }
}

interface ReceivedRequest {
  method: string
  url: string
  authorization?: string | undefined
}

describe("Gateway proxies", () => {
  let targetServer: Server
  let targetUrl: string
  let receivedRequests: ReceivedRequest[] = []

  let meetingApp: express.Express
  let usersApp: express.Express
  let authApp: express.Express

  const AUTH_TOKEN = "test-jwt-token"

  beforeAll(async () => {
    targetServer = createServer((req, res) => {
      receivedRequests.push({
        method: req.method ?? "",
        url: req.url ?? "",
        authorization: req.headers.authorization,
      })

      res.writeHead(200, {
        "Content-Type": "application/json",
      })

      res.end(JSON.stringify({ success: true }))
    })

    await new Promise<void>((resolve) => {
      targetServer.listen(0, "127.0.0.1", resolve)
    })

    const address = targetServer.address() as AddressInfo
    targetUrl = `http://127.0.0.1:${address.port}`

    process.env["AUTH_SERVICE_URL"] = targetUrl
    process.env["MEETING_SERVICE_URL"] = targetUrl

    vi.resetModules()

    const [{ meetingProxy }, { usersProxy }, { authProxy }] = await Promise.all(
      [
        import("../../../src/config/proxies/meeting.proxy.ts"),
        import("../../../src/config/proxies/user.proxy.ts"),
        import("../../../src/config/proxies/auth.proxy.ts"),
      ]
    )

    meetingApp = express()
    usersApp = express()
    authApp = express()

    // Meeting proxy
    meetingApp.use((req, _res, next) => {
      ;(req as ProxyRequest).auth = {
        authToken: AUTH_TOKEN,
      }
      next()
    })

    meetingApp.use("/api/meetings", meetingProxy)

    // Users proxy
    usersApp.use((req, _res, next) => {
      ;(req as ProxyRequest).auth = {
        authToken: AUTH_TOKEN,
      }
      next()
    })

    usersApp.use("/api/users", usersProxy)

    // Auth proxy
    authApp.use("/api/auth", authProxy)
  })

  beforeEach(() => {
    receivedRequests = []
  })

  afterAll(async () => {
    await new Promise<void>((resolve, reject) => {
      targetServer.close((error) => {
        if (error) reject(error)
        else resolve()
      })
    })
  })

  describe("meetingProxy", () => {
    it("should forward requests to the meetings service", async () => {
      const response = await request(meetingApp)
        .get("/api/meetings/123")
        .expect(200)

      expect(response.body).toEqual({ success: true })

      expect(receivedRequests).toHaveLength(1)

      expect(receivedRequests[0]).toMatchObject({
        method: "GET",
        url: "/api/meetings/123",
      })
    })

    it("should forward the Authorization bearer token", async () => {
      await request(meetingApp).get("/api/meetings").expect(200)

      expect(receivedRequests[0]?.authorization).toBe(`Bearer ${AUTH_TOKEN}`)
    })

    it("should preserve the HTTP method", async () => {
      await request(meetingApp).delete("/api/meetings/123").expect(200)

      expect(receivedRequests[0]?.method).toBe("DELETE")
    })
  })

  describe("usersProxy", () => {
    it("should forward requests to the auth service users endpoint", async () => {
      await request(usersApp).get("/api/users/123").expect(200)

      expect(receivedRequests[0]).toMatchObject({
        method: "GET",
        url: "/api/users/123",
      })
    })

    it("should forward the Authorization bearer token", async () => {
      await request(usersApp).get("/api/users").expect(200)

      expect(receivedRequests[0]?.authorization).toBe(`Bearer ${AUTH_TOKEN}`)
    })

    it("should preserve the HTTP method", async () => {
      await request(usersApp).delete("/api/users/123").expect(200)

      expect(receivedRequests[0]?.method).toBe("DELETE")
    })
  })

  describe("authProxy", () => {
    it("should forward requests to the auth service", async () => {
      await request(authApp).post("/api/auth/sign-in/email").expect(200)

      expect(receivedRequests[0]).toMatchObject({
        method: "POST",
        url: "/api/auth/sign-in/email",
      })
    })

    it("should not inject an Authorization token", async () => {
      await request(authApp).get("/api/auth/session").expect(200)

      expect(receivedRequests[0]?.authorization).toBeUndefined()
    })

    it("should preserve the HTTP method", async () => {
      await request(authApp).post("/api/auth/sign-out").expect(200)

      expect(receivedRequests[0]?.method).toBe("POST")
    })
  })
})
