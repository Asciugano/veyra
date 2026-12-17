import { afterEach, describe, expect, it } from "vitest"
import { eq } from "drizzle-orm"

import { db, user, userProfile } from "@workspace/db-auth"
import { createTestId } from "@workspace/tests/helpers"

import { UserRepository } from "../../../src/repositories/user.repository.ts"
import { setupIntegrationDatabase } from "../helers/database.ts"

setupIntegrationDatabase()

const createdUserIds: string[] = []

async function createUser() {
  const id = `user-${createTestId()}`

  const [created] = await db
    .insert(user)
    .values({
      id,
      name: "Test User",
      email: `${id}@example.test`,
    })
    .returning()

  createdUserIds.push(id)

  return created
}

async function createProfile(userId: string) {
  const [created] = await db
    .insert(userProfile)
    .values({
      userId,
      displayName: "Test Display",
      bio: "Test bio",
      timezone: "Europe/Rome",
    })
    .returning()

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
      const profile = await createProfile(created!.id)

      const result = await UserRepository.findById(created!.id)

      expect(result).not.toBeNull()
      expect(result?.user.id).toBe(created!.id)
      expect(result?.user.email).toBe(created!.email)
      expect(result?.profile?.id).toBe(profile!.id)
      expect(result?.profile?.displayName).toBe("Test Display")
    })

    it("returns user with null profile when profile does not exist", async () => {
      const created = await createUser()

      const result = await UserRepository.findById(created!.id)

      expect(result).not.toBeNull()
      expect(result?.user.id).toBe(created!.id)
      expect(result?.profile).toBeNull()
    })

    it("returns null when user does not exist", async () => {
      const result = await UserRepository.findById(`missing-${createTestId()}`)

      expect(result).toBeNull()
    })
  })

  describe("findAll", () => {
    it("returns users with their profiles", async () => {
      const firstUser = await createUser()
      const secondUser = await createUser()

      await createProfile(firstUser!.id)

      const result = await UserRepository.findAll()

      const first = result.find((item) => item.user.id === firstUser!.id)

      const second = result.find((item) => item.user.id === secondUser!.id)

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
    it("updates user name and email", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created!.id, {
        name: "Updated User",
        email: "updated@example.test",
      })

      expect(result).not.toBeNull()
      expect(result?.user.name).toBe("Updated User")
      expect(result?.user.email).toBe("updated@example.test")
      expect(result?.profile).toBeNull()
    })

    it("updates only provided fields", async () => {
      const created = await createUser()

      const originalEmail = created!.email

      const result = await UserRepository.update(created!.id, {
        name: "Updated Name",
      })

      expect(result?.user.name).toBe("Updated Name")
      expect(result?.user.email).toBe(originalEmail)
    })

    it("updates image URL and image key", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created!.id, {
        image: {
          url: "https://example.test/avatar.png",
          key: "avatars/test.png",
        },
      })

      expect(result?.user.image).toBe("https://example.test/avatar.png")

      expect(result?.user.imageKey).toBe("avatars/test.png")
    })

    it("updates only image URL", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created!.id, {
        image: {
          url: "https://example.test/new-avatar.png",
        },
      })

      expect(result?.user.image).toBe("https://example.test/new-avatar.png")
    })

    it("updates only image key", async () => {
      const created = await createUser()

      const result = await UserRepository.update(created!.id, {
        image: {
          key: "avatars/new-key.png",
        },
      })

      expect(result?.user.imageKey).toBe("avatars/new-key.png")
    })

    it("returns null when user does not exist", async () => {
      const result = await UserRepository.update(`missing-${createTestId()}`, {
        name: "Updated User",
      })

      expect(result).toBeNull()
    })
  })

  describe("updateRole", () => {
    it("updates user role to ADMIN", async () => {
      const created = await createUser()

      const result = await UserRepository.updateRole(created!.id, "ADMIN")

      expect(result).not.toBeNull()
      expect(result?.user.role).toBe("ADMIN")
      expect(result?.profile).toBeNull()
    })

    it("updates user role to USER", async () => {
      const created = await createUser()

      await UserRepository.updateRole(created!.id, "ADMIN")

      const result = await UserRepository.updateRole(created!.id, "USER")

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

      const deleted = await UserRepository.delete(created!.id)

      const result = await UserRepository.findById(created!.id)

      expect(deleted).toBe(true)
      expect(result).toBeNull()
    })

    it("deletes associated profile through cascade", async () => {
      const created = await createUser()
      const profile = await createProfile(created!.id)

      const deleted = await UserRepository.delete(created!.id)

      const [remainingProfile] = await db
        .select()
        .from(userProfile)
        .where(eq(userProfile.id, profile!.id))

      expect(deleted).toBe(true)
      expect(remainingProfile).toBeUndefined()
    })

    it("returns false when user does not exist", async () => {
      const deleted = await UserRepository.delete(`missing-${createTestId()}`)

      expect(deleted).toBe(false)
    })
  })
})
