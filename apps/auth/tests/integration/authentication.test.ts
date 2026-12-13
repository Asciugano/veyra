import { afterAll, beforeAll, describe, expect, it } from "vitest"
import request from "supertest"

import { app } from "../../src/app.ts"
import { client, db } from "@workspace/db-auth"
import { createTestId } from "@workspace/tests/helpers"
import { sql } from "drizzle-orm"

const password = "VeyraTest123!"

describe("Authentication", () => {
  beforeAll(async () => {
    await db.execute(sql`SELECT 1`)
  })

  afterAll(async () => {
    await client.end()
  })

  it("registers a new user", async () => {
    console.log("[TEST] Starting")

    const email = `user-${createTestId()}@example.test`

    console.log("[TEST] Sending request")

    const response = await request(app)
      .post("/api/auth/sign-up/email")
      .set("Origin", process.env["GATEWAY_URL"]!)
      .send({
        name: "Test User",
        email,
        password,
      })

    console.log("[TEST] Response received", response.status)

    expect(response.status).toBe(200)
    expect(response.body.user.email).toBe(email)
    expect(response.body.user.role).toBe("USER")
  })

  it("does not allow a user to assign themselves the ADMIN role", async () => {
    const email = `user-${createTestId()}@example.test`

    const response = await request(app)
      .post("/api/auth/sign-up/email")
      .set("Origin", process.env["GATEWAY_URL"]!)
      .send({
        name: "Test User",
        email,
        password,
        role: "ADMIN",
      })

    expect(response.status).toBe(200)
    expect(response.body.user.role).toBe("USER")
  })

  it("rejects an already registered email", async () => {
    const email = `duplicate-${createTestId()}@example.test`

    const agent = request.agent(app)

    await agent
      .post("/api/auth/sign-up/email")
      .send({
        name: "Test User",
        email,
        password,
      })
      .expect(200)

    const response = await agent.post("/api/auth/sign-up/email").send({
      name: "Another User",
      email,
      password,
    })

    expect(response.status).toBeGreaterThanOrEqual(400)
    expect(response.status).toBeLessThan(500)
  })

  it("allows login with correct credentials", async () => {
    const email = `login-${createTestId()}@example.test`
    const agent = request.agent(app)

    await agent
      .post("/api/auth/sign-up/email")
      .send({
        name: "Test User",
        email,
        password,
      })
      .expect(200)

    const response = await agent.post("/api/auth/sign-in/email").send({
      email,
      password,
    })

    expect(response.status).toBe(200)
    expect(response.body.user.email).toBe(email)
  })

  it("rejects an incorrect password", async () => {
    const email = `wrong-password-${createTestId()}@example.test`

    await request(app)
      .post("/api/auth/sign-up/email")
      .send({
        name: "Test User",
        email,
        password,
      })
      .expect(200)

    const response = await request(app).post("/api/auth/sign-in/email").send({
      email,
      password: "WrongPassword123!",
    })

    expect(response.status).toBeGreaterThanOrEqual(400)
    expect(response.status).toBeLessThan(500)
  })
})
