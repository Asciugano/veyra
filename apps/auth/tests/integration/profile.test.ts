import { describe, expect, it } from "vitest"
import request from "supertest"

import { app } from "../../src/app.ts"
import { setupIntegrationDatabase } from "./helpers/database.ts"
import { eq } from "drizzle-orm"
import { db, user, userProfile } from "@workspace/db-auth"
import { getInitials } from "@workspace/types"

setupIntegrationDatabase()

describe("User profile", () => {
  it("should create a profile after user registration", async () => {
    const response = await request(app).post("/api/auth/sign-up/email").send({
      name: "Test User",
      email: "profile@test.com",
      password: "TestPassword123!",
    })

    expect(response.status).toBe(200)

    const createdUser = response.body.user

    expect(createdUser).toBeDefined()

    const [profile] = await db
      .select()
      .from(userProfile)
      .where(eq(userProfile.userId, createdUser.id))

    expect(profile).toBeDefined()

    expect(profile).toMatchObject({
      userId: createdUser.id,
      displayName: getInitials(createdUser.name),
      timezone: "UTC",
    })

    expect(profile?.bio).toBeNull()
  })

  it("should prevent duplicate profiles for the same user", async () => {
    const response = await request(app).post("/api/auth/sign-up/email").send({
      name: "Duplicate Test",
      email: "duplicate@test.com",
      password: "TestPassword123!",
    })

    expect(response.status).toBe(200)

    const userId = response.body.user.id

    const profiles = await db
      .select()
      .from(userProfile)
      .where(eq(userProfile.userId, userId))

    expect(profiles).toHaveLength(1)
  })

  it("should delete the profile when its user is deleted", async () => {
    const response = await request(app).post("/api/auth/sign-up/email").send({
      name: "Delete Test",
      email: "delete@test.com",
      password: "TestPassword123!",
    })

    expect(response.status).toBe(200)

    const userId = response.body.user.id

    await db.delete(user).where(eq(user.id, userId))

    const profiles = await db
      .select()
      .from(userProfile)
      .where(eq(userProfile.userId, userId))

    expect(profiles).toHaveLength(0)
  })
})
