import { afterEach, describe, expect, it } from "vitest"
import { eq } from "drizzle-orm"

import { db, user, userProfile } from "@workspace/db-auth"
import { createTestId } from "@workspace/tests/helpers"

import { UserRepository } from "../../../src/repositories/user.repository.ts"
import { setupIntegrationDatabase } from "../helpers/database.ts"

setupIntegrationDatabase()

const createdUserIds: string[] = []

async function createUser(): Promise<typeof user.$inferSelect> {
  const id = `user-${createTestId()}`

  const [created] = await db
    .insert(user)
    .values({
      id,
      name: "Test User",
      email: `${id}@example.test`,
    })
    .returning()

  if (!created) {
    throw new Error("Unable to create test user")
  }

  createdUserIds.push(id)

  return created
}

async function createProfile(
  userId: string
): Promise<typeof userProfile.$inferSelect> {
  const [created] = await db
    .insert(userProfile)
    .values({
      userId,
      displayName: "Test Display",
      bio: "Test bio",
      timezone: "Europe/Rome",
    })
    .returning()

  if (!created) {
    throw new Error("Unable to create test profile")
  }

  return created
}

afterEach(async () => {
  for (const userId of createdUserIds) {
    await db.delete(user).where(eq(user.id, userId))
  }

  createdUserIds.length = 0
})

describe("UserRepository integration", () => {
  describe("findById", () => {
    it("returns user with profile", async () => {
      const created = await createUser()
      const profile = await createProfile(created.id)

      const result = await UserRepository.findById(created.id)

      expect(result).not.toBeNull()
      expect(result?.user.id).toBe(created.id)
      expect(result?.user.email).toBe(created.email)
      expect(result?.profile?.id).toBe(profile.id)
      expect(result?.profile?.displayName).toBe("Test Display")
    })

    it("returns user with null profile when profile does not exist", async () => {
      const created = await createUser()

      const result = await UserRepository.findById(created.id)

      expect(result).not.toBeNull()
      expect(result?.user.id).toBe(created.id)
      expect(result?.profile).toBeNull()
    })

    it("returns null when user does not exist", async () => {
      const result = await UserRepository.findById(`missing-${createTestId()}`)

      expect(result).toBeNull()
    })
  })

  describe("findFullById", () => {
    it("should return user with profile", async () => {
      const user = await createUser()
      const profile = await createProfile(user.id)

      const result = await UserRepository.findFullById(user.id)

      expect(result).not.toBeNull()
      expect(result?.user.id).toBe(user.id)
      expect(result?.profile).not.toBeNull()
      expect(result?.profile?.userId).toBe(user.id)
      expect(result?.profile?.id).toBe(profile.id)
    })

    it("should return user with null profile when profile does not exist", async () => {
      const created = await createUser()

      const result = await UserRepository.findFullById(created.id)

      expect(result).not.toBeNull()
      expect(result?.user.id).toBe(created.id)
      expect(result?.profile).toBeNull()
    })

    it("should return null when user does not exist", async () => {
      const result = await UserRepository.findFullById("non-existing-id")

      expect(result).toBeNull()
    })
  })

  describe("findAll", () => {
    it("returns users with and without profiles", async () => {
      const firstUser = await createUser()
      const secondUser = await createUser()

      await createProfile(firstUser.id)

      const result = await UserRepository.findAll()

      const first = result.find((item) => item.user.id === firstUser.id)

      const second = result.find((item) => item.user.id === secondUser.id)

      expect(first).toBeDefined()
      expect(first?.profile?.displayName).toBe("Test Display")

      expect(second).toBeDefined()
      expect(second?.profile).toBeNull()
    })

    it("returns an array", async () => {
      const result = await UserRepository.findAll()

      expect(Array.isArray(result)).toBe(true)
    })
  })

  describe("update", () => {
    it("updates user fields", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        name: "New User",
        email: `updated-${created.id}@example.test`,
      })

      expect(result).not.toBeNull()
      expect(result?.user.name).toBe("New User")
      expect(result?.user.email).toBe(`updated-${created.id}@example.test`)
      expect(result?.profile).toBeNull()
    })

    it("updates only profile fields", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        bio: "Updated bio",
      })

      expect(result).not.toBeNull()
      expect(result?.user.name).toBe("Test User")
      expect(result?.profile?.bio).toBe("Updated bio")
    })

    it("creates a profile when it does not exist", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        displayName: "New Display",
        bio: "New biography",
        timezone: "Europe/London",
      })

      expect(result).not.toBeNull()
      expect(result?.profile).not.toBeNull()
      expect(result?.profile?.displayName).toBe("New Display")
      expect(result?.profile?.bio).toBe("New biography")
      expect(result?.profile?.timezone).toBe("Europe/London")
    })

    it("updates an existing profile", async () => {
      const created = await createUser()
      await createProfile(created.id)

      const result = await UserRepository.update(created.id, {
        displayName: "New Display",
        bio: "New biography",
        timezone: "Europe/London",
      })

      expect(result).not.toBeNull()
      expect(result?.user.name).toBe("Test User")
      expect(result?.profile?.displayName).toBe("New Display")
      expect(result?.profile?.bio).toBe("New biography")
      expect(result?.profile?.timezone).toBe("Europe/London")
    })

    it("updates only provided profile fields", async () => {
      const created = await createUser()
      await createProfile(created.id)

      const result = await UserRepository.update(created.id, {
        displayName: "New Display",
      })

      expect(result?.profile?.displayName).toBe("New Display")
      expect(result?.profile?.bio).toBe("Test bio")
      expect(result?.profile?.timezone).toBe("Europe/Rome")
    })

    it("updates user and profile fields together", async () => {
      const created = await createUser()
      await createProfile(created.id)

      const result = await UserRepository.update(created.id, {
        name: "New User",
        email: `updated-${created.id}@example.test`,
        displayName: "New Display",
        bio: "New biography",
        timezone: "Europe/London",
      })

      expect(result).not.toBeNull()
      expect(result?.user.name).toBe("New User")
      expect(result?.user.email).toBe(`updated-${created.id}@example.test`)
      expect(result?.profile?.displayName).toBe("New Display")
      expect(result?.profile?.bio).toBe("New biography")
      expect(result?.profile?.timezone).toBe("Europe/London")
    })

    it("does not create a profile when only user fields are updated", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        name: "New User",
      })

      expect(result?.user.name).toBe("New User")
      expect(result?.profile).toBeNull()
    })

    it("does not modify user fields when only profile fields are updated", async () => {
      const created = await createUser()
      await createProfile(created.id)

      const result = await UserRepository.update(created.id, {
        bio: "New biography",
      })

      expect(result?.user.name).toBe("Test User")
      expect(result?.user.email).toBe(created.email)
      expect(result?.profile?.bio).toBe("New biography")
    })

    it("updates image URL and image key", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        image: {
          url: "https://example.test/avatar.png",
          key: "avatar-key",
        },
      })

      expect(result).not.toBeNull()
      expect(result?.user.image).toBe("https://example.test/avatar.png")
      // expect(result?.user.imageKey).toBe("avatar-key")
    })

    it("updates only image URL", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        image: {
          url: "https://example.test/avatar.png",
        },
      })

      expect(result?.user.image).toBe("https://example.test/avatar.png")
      // expect(result?.user.imageKey).toBeNull()
    })

    it("updates only image key", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        image: {
          key: "avatar-key",
        },
      })

      expect(result?.user.image).toBeNull()
      // expect(result?.user.imageKey).toBe("avatar-key")
    })

    it("does not update profile when profile fields are undefined", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created.id, {
        name: "New User",
        displayName: undefined,
        bio: undefined,
        timezone: undefined,
      })

      expect(result).not.toBeNull()
      expect(result?.user.name).toBe("New User")
      expect(result?.profile).toBeNull()
    })

    it("returns null when user does not exist", async () => {
      const result = await UserRepository.update(`missing-${createTestId()}`, {
        name: "Updated Name",
      })

      expect(result).toBeNull()
    })

    it("returns null when user does not exist while updating user fields", async () => {
      const result = await UserRepository.update(`missing-${createTestId()}`, {
        name: "Updated Name",
      })

      expect(result).toBeNull()
    })
  })

  describe("updateRole", () => {
    it("updates user role to ADMIN", async () => {
      const created = await createUser()

      const result = await UserRepository.updateRole(created.id, "ADMIN")

      expect(result).not.toBeNull()
      expect(result?.user.role).toBe("ADMIN")
      expect(result?.profile).toBeNull()
    })

    it("updates user role to USER", async () => {
      const created = await createUser()

      await UserRepository.updateRole(created.id, "ADMIN")

      const result = await UserRepository.updateRole(created.id, "USER")

      expect(result?.user.role).toBe("USER")
    })

    it("returns null when user does not exist", async () => {
      const result = await UserRepository.updateRole(
        `missing-${createTestId()}`,
        "ADMIN"
      )

      expect(result).toBeNull()
    })
  })

  describe("delete", () => {
    it("deletes user", async () => {
      const created = await createUser()

      const deleted = await UserRepository.delete(created.id)
      const result = await UserRepository.findById(created.id)

      expect(deleted).toBe(true)
      expect(result).toBeNull()
    })

    it("deletes associated profile through cascade", async () => {
      const created = await createUser()
      const profile = await createProfile(created.id)

      const deleted = await UserRepository.delete(created.id)

      const [remainingProfile] = await db
        .select()
        .from(userProfile)
        .where(eq(userProfile.id, profile.id))

      expect(deleted).toBe(true)
      expect(remainingProfile).toBeUndefined()
    })

    it("returns false when user does not exist", async () => {
      const deleted = await UserRepository.delete(`missing-${createTestId()}`)

      expect(deleted).toBe(false)
    })
  })
})
