import { afterAll, beforeAll, describe, expect, it } from "vitest"
import request from "supertest"
import { sql } from "drizzle-orm"

import { app } from "../../src/app.ts"
import { client, db } from "@workspace/db-auth"
import { createTestId } from "@workspace/tests/helpers"

const password = "NestoraTest123!"

describe("Session", () => {
  beforeAll(async () => {
    // INFO: Verifica che il database sia raggiungibile.
    await db.execute(sql`SELECT 1`)
  })

  afterAll(async () => {
    await client.end()
  })

  it("returns the current session for an authenticated user", async () => {
    const email = `session-${createTestId()}@example.test`
    const agent = request.agent(app)

    await agent
      .post("/api/auth/sign-up/email")
      .send({
        name: "Test User",
        email,
        password,
      })
      .expect(200)

    const response = await agent.get("/api/auth/get-session")

    expect(response.status).toBe(200)
    expect(response.body.user.email).toBe(email)
    expect(response.body.session).toBeDefined()
  })

  it("returns no session for an anonymous user", async () => {
    const response = await request(app).get("/api/auth/get-session")

    expect(response.status).toBe(200)
    expect(response.body).toBeNull()
  })

  it("invalidates the session after logout", async () => {
    const email = `logout-${createTestId()}@example.test`
    const agent = request.agent(app)

    await agent
      .post("/api/auth/sign-up/email")
      .send({
        name: "Test User",
        email,
        password,
      })
      .expect(200)

    const logoutResponse = await agent.post("/api/auth/sign-out")

    expect(logoutResponse.status).toBe(200)

    const sessionResponse = await agent.get("/api/auth/get-session")

    expect(sessionResponse.status).toBe(200)
    expect(sessionResponse.body).toBeNull()
  })
})
