import { eq } from "drizzle-orm"
import request from "supertest"
import { describe, expect, it } from "vitest"

import { db, user } from "@workspace/db-auth"
import { createTestId } from "@workspace/tests/helpers"
import { UserRole } from "@workspace/types"
import { app } from "../../src/app.ts"

import { setupIntegrationDatabase } from "./helpers/database.ts"

const password = "VeyraTest123!"

setupIntegrationDatabase()

type TestUser = {
  id: string
  name: string
  email: string
  role: string
}

async function createUser(name = "Test User") {
  const agent = request.agent(app)
  const email = `user-${createTestId()}@example.test`

  const response = await agent
    .post("/api/auth/sign-up/email")
    .set("Origin", process.env["GATEWAY_URL"]!)
    .send({
      name,
      email,
      password,
    })

  expect(response.status).toBe(200)

  const createdUser = response.body.user as TestUser

  return {
    agent,
    user: createdUser,
  }
}

async function createAdmin() {
  const account = await createUser("Admin User")

  await db
    .update(user)
    .set({ role: UserRole.ADMIN })
    .where(eq(user.id, account.user.id))

  return account
}

describe("Users endpoints", () => {
  describe("GET /users", () => {
    it("should reject unauthenticated requests", async () => {
      const response = await request(app).get("/users")

      expect(response.status).toBe(401)
    })

    it("should reject requests from regular users", async () => {
      const { agent } = await createUser()

      const response = await agent.get("/users")

      expect(response.status).toBe(403)
    })

    it("should return all users for an admin", async () => {
      const admin = await createAdmin()
      const target = await createUser()

      const response = await admin.agent.get("/users")

      expect(response.status).toBe(200)
      expect(response.body).toBeInstanceOf(Array)

      expect(
        response.body.some(
          (entry: { user: TestUser }) => entry.user.id === admin.user.id
        )
      ).toBe(true)

      expect(
        response.body.some(
          (entry: { user: TestUser }) => entry.user.id === target.user.id
        )
      ).toBe(true)
    })
  })

  describe("GET /users/me", () => {
    it("should reject unauthenticated requests", async () => {
      const response = await request(app).get("/users/me")

      expect(response.status).toBe(401)
    })

    it("should return the authenticated user's data", async () => {
      const { agent, user: createdUser } = await createUser()

      const response = await agent.get("/users/me")

      expect(response.status).toBe(200)

      expect(response.body.user.id).toBe(createdUser.id)
      expect(response.body.user.email).toBe(createdUser.email)

      expect(response.body.profile).toMatchObject({
        userId: createdUser.id,
        displayName: createdUser.name,
        bio: null,
        timezone: "UTC",
      })
    })
  })

  describe("GET /users/:id", () => {
    it("should return a user without authentication", async () => {
      const { user: createdUser } = await createUser()

      const response = await request(app).get(`/users/${createdUser.id}`)

      expect(response.status).toBe(200)
      expect(response.body.user.id).toBe(createdUser.id)
      expect(response.body.user.email).toBe(createdUser.email)
    })

    it("should return 404 when the user does not exist", async () => {
      const response = await request(app).get(
        `/users/missing-${createTestId()}`
      )

      expect(response.status).toBe(404)
    })
  })

  describe("PATCH /users/me", () => {
    it("should reject unauthenticated requests", async () => {
      const response = await request(app)
        .patch("/users/me")
        .send({ name: "Updated Name" })

      expect(response.status).toBe(401)
    })

    it("should update the authenticated user's data", async () => {
      const { agent, user: createdUser } = await createUser()

      const response = await agent
        .patch("/users/me")
        .send({ name: "Updated Name" })

      expect(response.status).toBe(200)
      expect(response.body.user.id).toBe(createdUser.id)
      expect(response.body.user.name).toBe("Updated Name")
    })

    it("should reject requests when the authenticated user no longer exists", async () => {
      const { agent, user: createdUser } = await createUser()

      await db.delete(user).where(eq(user.id, createdUser.id))

      const response = await agent
        .patch("/users/me")
        .send({ name: "Updated Name" })

      expect(response.status).toBe(401)
    })
  })

  describe("PATCH /users/:id", () => {
    it("should reject requests from regular users", async () => {
      const account = await createUser()
      const target = await createUser()

      const response = await account.agent
        .patch(`/users/${target.user.id}`)
        .send({ name: "Updated Name" })

      expect(response.status).toBe(403)
    })

    it("should update a user's data for an admin", async () => {
      const admin = await createAdmin()
      const target = await createUser()

      const response = await admin.agent
        .patch(`/users/${target.user.id}`)
        .send({ name: "Updated By Admin" })

      expect(response.status).toBe(200)
      expect(response.body.user.id).toBe(target.user.id)
      expect(response.body.user.name).toBe("Updated By Admin")
    })

    it("should return 404 when the user does not exist", async () => {
      const admin = await createAdmin()

      const response = await admin.agent
        .patch(`/users/missing-${createTestId()}`)
        .send({ name: "Updated Name" })

      expect(response.status).toBe(404)
    })
  })

  describe("PUT /users/:id/role", () => {
    it("should reject requests from regular users", async () => {
      const account = await createUser()
      const target = await createUser()

      const response = await account.agent
        .put(`/users/${target.user.id}/role`)
        .send({ role: UserRole.ADMIN })

      expect(response.status).toBe(403)
    })

    it("should update a user's role for an admin", async () => {
      const admin = await createAdmin()
      const target = await createUser()

      const response = await admin.agent
        .put(`/users/${target.user.id}/role`)
        .send({ role: UserRole.ADMIN })

      expect(response.status).toBe(200)
      expect(response.body.user.id).toBe(target.user.id)
      expect(response.body.user.role).toBe(UserRole.ADMIN)
    })

    it("should return 404 when the user does not exist", async () => {
      const admin = await createAdmin()

      const response = await admin.agent
        .put(`/users/missing-${createTestId()}/role`)
        .send({ role: UserRole.ADMIN })

      expect(response.status).toBe(404)
    })
  })

  describe("DELETE /users/:id", () => {
    it("should reject unauthenticated requests", async () => {
      const response = await request(app).delete(
        `/users/missing-${createTestId()}`
      )

      expect(response.status).toBe(401)
    })

    it("should reject requests from regular users", async () => {
      const account = await createUser()
      const target = await createUser()

      const response = await account.agent.delete(`/users/${target.user.id}`)

      expect(response.status).toBe(403)
    })

    it("should delete a user for an admin", async () => {
      const admin = await createAdmin()
      const target = await createUser()

      const response = await admin.agent.delete(`/users/${target.user.id}`)

      expect(response.status).toBe(204)
      expect(response.text).toBe("")

      const deletedUser = await request(app).get(`/users/${target.user.id}`)

      expect(deletedUser.status).toBe(404)
    })

    it("should return 404 when the user does not exist", async () => {
      const admin = await createAdmin()

      const response = await admin.agent.delete(
        `/users/missing-${createTestId()}`
      )

      expect(response.status).toBe(404)
    })
  })

  describe("DELETE /users/me", () => {
    it("should reject unauthenticated requests", async () => {
      const response = await request(app).delete("/users/me")

      expect(response.status).toBe(401)
    })

    it("should delete the authenticated user's account", async () => {
      const { agent, user: createdUser } = await createUser()

      const response = await agent.delete("/users/me")

      expect(response.status).toBe(204)
      expect(response.text).toBe("")

      const deletedUser = await request(app).get(`/users/${createdUser.id}`)

      expect(deletedUser.status).toBe(404)
    })

    it("should reject requests when the authenticated user no longer exists", async () => {
      const { agent, user: createdUser } = await createUser()

      await db.delete(user).where(eq(user.id, createdUser.id))

      const response = await agent.delete("/users/me")

      expect(response.status).toBe(401)
    })
  })
})
