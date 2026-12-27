import express, { type Request, type Response } from "express"
import { createServer, type Server } from "node:http"
import type { AddressInfo } from "node:net"
import request from "supertest"
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest"

interface ReceivedRequest {
  method: string
  url: string
  authorization?: string | undefined
  cookie?: string | undefined
  body: string
}

let authServer: Server
let meetingServer: Server

let gateway: express.Express

const authRequests: ReceivedRequest[] = []
const meetingRequests: ReceivedRequest[] = []

const originalAuthUrl = process.env["AUTH_SERVICE_URL"]
const originalMeetingUrl = process.env["MEETING_SERVICE_URL"]

function createBackendServer(requests: ReceivedRequest[]): Server {
  return createServer(async (req, res) => {
    const chunks: Buffer[] = []

    for await (const chunk of req) {
      chunks.push(Buffer.from(chunk))
    }

    requests.push({
      method: req.method ?? "",
      url: req.url ?? "",
      ...(req.headers["authorization"] !== undefined && {
        authorization: req.headers["authorization"].toString(),
      }),
      ...(req.headers["cookie"] !== undefined && {
        cookie: req.headers["cookie"].toString(),
      }),
      body: Buffer.concat(chunks).toString(),
    })

    res.setHeader("Content-Type", "application/json")
    res.setHeader("Set-Cookie", "backend-session=valid; Path=/")
    res.end(JSON.stringify({ status: "OK" }))
  })
}

async function startServer(server: Server): Promise<number> {
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject)
    server.listen(0, "127.0.0.1", resolve)
  })

  return (server.address() as AddressInfo).port
}

async function closeServer(server: Server): Promise<void> {
  if (!server.listening) return

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error)
      else resolve()
    })
  })
}

describe("Gateway proxies", () => {
  beforeAll(async () => {
    authServer = createBackendServer(authRequests)
    meetingServer = createBackendServer(meetingRequests)

    const authPort = await startServer(authServer)
    const meetingPort = await startServer(meetingServer)

    process.env["AUTH_SERVICE_URL"] = `http://127.0.0.1:${authPort}`

    process.env["MEETING_SERVICE_URL"] = `http://127.0.0.1:${meetingPort}`

    // I proxy leggono le variabili d'ambiente durante l'import.
    const { authProxy } =
      await import("../../../src/config/proxies/auth.proxy.ts")

    const { usersProxy } =
      await import("../../../src/config/proxies/user.proxy.ts")

    const { meetingProxy } =
      await import("../../../src/config/proxies/meeting.proxy.ts")

    gateway = express()

    gateway.use("/api/auth", authProxy)

    gateway.use(
      "/api/users",
      (req: Request, _res: Response, next) => {
        if (req.headers["x-test-auth"] === "true") {
          req.auth = {
            userId: "user-1",
            userRole: "USER",
            authToken: "test-jwt-token",
          }
        }

        next()
      },
      usersProxy
    )

    gateway.use(
      "/api/meetings",
      (req: Request, _res: Response, next) => {
        if (req.headers["x-test-auth"] === "true") {
          req.auth = {
            userId: "user-1",
            userRole: "USER",
            authToken: "test-jwt-token",
          }
        }

        next()
      },
      meetingProxy
    )
  })

  afterAll(async () => {
    await Promise.all([closeServer(authServer), closeServer(meetingServer)])

    if (originalAuthUrl === undefined) {
      delete process.env["AUTH_SERVICE_URL"]
    } else {
      process.env["AUTH_SERVICE_URL"] = originalAuthUrl
    }

    if (originalMeetingUrl === undefined) {
      delete process.env["MEETING_SERVICE_URL"]
    } else {
      process.env["MEETING_SERVICE_URL"] = originalMeetingUrl
    }
  })

  beforeEach(() => {
    authRequests.length = 0
    meetingRequests.length = 0
  })

  describe("authProxy", () => {
    it("should forward authentication requests", async () => {
      const response = await request(gateway)
        .post("/api/auth/sign-up/email")
        .send({
          email: "test@example.com",
          password: "password",
        })

      expect(response.status).toBe(200)

      expect(authRequests[0]).toMatchObject({
        method: "POST",
        url: "/api/auth/sign-up/email",
      })

      expect(JSON.parse(authRequests[0]!.body)).toEqual({
        email: "test@example.com",
        password: "password",
      })
    })

    it("should forward cookies and response headers", async () => {
      const response = await request(gateway)
        .post("/api/auth/sign-in/email")
        .set("Cookie", "session=existing")
        .send({ email: "test@example.com" })

      expect(response.status).toBe(200)

      expect(authRequests[0]!.cookie).toBe("session=existing")

      expect(response.headers["set-cookie"]).toContain(
        "backend-session=valid; Path=/"
      )
    })

    it("should preserve HTTP methods", async () => {
      const response = await request(gateway).get("/api/auth/session")

      expect(response.status).toBe(200)
      expect(authRequests[0]!.method).toBe("GET")
      expect(authRequests[0]!.url).toBe("/api/auth/session")
    })
  })

  describe("usersProxy", () => {
    it("should forward requests with Bearer token", async () => {
      const response = await request(gateway)
        .get("/api/users/me")
        .set("x-test-auth", "true")

      expect(response.status).toBe(200)
      expect(authRequests[0]!.url).toBe("/api/users/me")
      expect(authRequests[0]!.authorization).toBe("Bearer test-jwt-token")
    })

    it("should forward requests without Authorization when no token exists", async () => {
      const response = await request(gateway).get("/api/users/me")

      expect(response.status).toBe(200)
      expect(authRequests[0]!.url).toBe("/api/users/me")
      expect(authRequests[0]!.authorization).toBeUndefined()
    })
  })

  describe("meetingProxy", () => {
    it("should forward requests with Bearer token", async () => {
      const response = await request(gateway)
        .get("/api/meetings")
        .set("x-test-auth", "true")

      expect(response.status).toBe(200)

      expect(meetingRequests[0]!.url).toMatch(/^\/api\/meetings\/?$/)

      expect(meetingRequests[0]!.authorization).toBe("Bearer test-jwt-token")
    })

    it("should forward requests without Authorization when no token exists", async () => {
      const response = await request(gateway).get("/api/meetings")

      expect(response.status).toBe(200)

      expect(meetingRequests[0]!.url).toMatch(/^\/api\/meetings\/?$/)

      expect(meetingRequests[0]!.authorization).toBeUndefined()
    })

    it("should preserve POST body", async () => {
      const response = await request(gateway)
        .post("/api/meetings")
        .set("x-test-auth", "true")
        .send({ title: "Test meeting" })

      expect(response.status).toBe(200)

      expect(meetingRequests[0]!.method).toBe("POST")

      expect(JSON.parse(meetingRequests[0]!.body)).toEqual({
        title: "Test meeting",
      })
    })

    it("should preserve PATCH requests", async () => {
      const response = await request(gateway)
        .patch("/api/meetings/meeting-1")
        .set("x-test-auth", "true")
        .send({ title: "Updated meeting" })

      expect(response.status).toBe(200)

      expect(meetingRequests[0]!.method).toBe("PATCH")
      expect(meetingRequests[0]!.url).toBe("/api/meetings/meeting-1")
    })
  })
})
