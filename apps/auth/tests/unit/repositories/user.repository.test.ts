import { beforeEach, describe, expect, it, vi } from "vitest"
import { UserRepository } from "../../../src/repositories/user.repository.ts"
import { user } from "@workspace/db-auth"

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}))

vi.mock("@workspace/db-auth", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@workspace/db-auth")>()

  return {
    ...actual,
    db: mockDb,
  }
})

function createQuery(result: unknown) {
  const query = {
    from: vi.fn(),
    leftJoin: vi.fn(),
    where: vi.fn(),
    set: vi.fn(),
    returning: vi.fn(),
    then: (
      resolve?: (value: unknown) => unknown,
      reject?: (reason: unknown) => unknown
    ) => Promise.resolve(result).then(resolve, reject),
  }

  query.from.mockReturnValue(query)
  query.leftJoin.mockReturnValue(query)
  query.where.mockReturnValue(query)
  query.set.mockReturnValue(query)
  query.returning.mockResolvedValue(result)

  return query
}

const userId = "user-test-123"

const userRecord = {
  id: userId,
  name: "Test User",
  email: "test@example.test",
  emailVerified: false,
  image: null,
  imageKey: null,
  role: "USER" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
}

const profileRecord = {
  id: "00000000-0000-4000-8000-000000000001",
  userId,
  displayName: "Test Display",
  bio: "Test bio",
  timezone: "Europe/Rome",
  createdAt: new Date(),
  updatedAt: new Date(),
}

const userWithProfile = {
  user: userRecord,
  profile: profileRecord,
}

describe("UserRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("findById", () => {
    it("returns a user with profile when found", async () => {
      const query = createQuery([userWithProfile])
      mockDb.select.mockReturnValue(query)

      const result = await UserRepository.findById(userId)

      expect(result).toEqual(userWithProfile)
      expect(mockDb.select).toHaveBeenCalledOnce()
      expect(query.from).toHaveBeenCalledOnce()
      expect(query.leftJoin).toHaveBeenCalledOnce()
      expect(query.where).toHaveBeenCalledOnce()
    })

    it("returns null when user does not exist", async () => {
      const query = createQuery([])
      mockDb.select.mockReturnValue(query)

      const result = await UserRepository.findById(userId)

      expect(result).toBeNull()
    })

    it("returns user with null profile when profile does not exist", async () => {
      const resultData = {
        user: userRecord,
        profile: null,
      }

      const query = createQuery([resultData])
      mockDb.select.mockReturnValue(query)

      const result = await UserRepository.findById(userId)

      expect(result).toEqual(resultData)
      expect(result?.profile).toBeNull()
    })
  })

  describe("findAll", () => {
    it("returns all users with their profiles", async () => {
      const records = [
        userWithProfile,
        {
          user: { ...userRecord, id: "user-test-456" },
          profile: null,
        },
      ]

      const query = createQuery(records)
      mockDb.select.mockReturnValue(query)

      const result = await UserRepository.findAll()

      expect(result).toEqual(records)
      expect(result).toHaveLength(2)
      expect(query.leftJoin).toHaveBeenCalledOnce()
    })

    it("returns an empty array when there are no users", async () => {
      const query = createQuery([])
      mockDb.select.mockReturnValue(query)

      const result = await UserRepository.findAll()

      expect(result).toEqual([])
    })
  })

  describe("update", () => {
    it("updates user data", async () => {
      const updatedUser = {
        ...userRecord,
        name: "Updated User",
        email: "updated@example.test",
      }

      const query = createQuery([updatedUser])
      mockDb.update.mockReturnValue(query)

      const result = await UserRepository.update(userId, {
        name: "Updated User",
        email: "updated@example.test",
      })

      expect(query.set).toHaveBeenCalledWith({
        name: "Updated User",
        email: "updated@example.test",
      })

      expect(result).toEqual({
        user: updatedUser,
        profile: null,
      })
    })

    it("updates only the provided fields", async () => {
      const updatedUser = {
        ...userRecord,
        name: "Updated User",
      }

      const query = createQuery([updatedUser])
      mockDb.update.mockReturnValue(query)

      const result = await UserRepository.update(userId, {
        name: "Updated User",
      })

      expect(query.set).toHaveBeenCalledWith({
        name: "Updated User",
      })

      expect(result?.user.name).toBe("Updated User")
    })

    it("updates image URL and image key", async () => {
      const updatedUser = {
        ...userRecord,
        image: "https://example.test/avatar.png",
        imageKey: "avatars/test.png",
      }

      const query = createQuery([updatedUser])
      mockDb.update.mockReturnValue(query)

      const result = await UserRepository.update(userId, {
        image: {
          url: "https://example.test/avatar.png",
          key: "avatars/test.png",
        },
      })

      expect(query.set).toHaveBeenCalledWith({
        image: "https://example.test/avatar.png",
        imageKey: "avatars/test.png",
      })

      expect(result?.user.image).toBe("https://example.test/avatar.png")
      expect(result?.user.imageKey).toBe("avatars/test.png")
    })

    it("updates only the image URL when key is omitted", async () => {
      const query = createQuery([
        {
          ...userRecord,
          image: "https://example.test/avatar.png",
        },
      ])

      mockDb.update.mockReturnValue(query)

      await UserRepository.update(userId, {
        image: {
          url: "https://example.test/avatar.png",
        },
      })

      expect(query.set).toHaveBeenCalledWith({
        image: "https://example.test/avatar.png",
      })
    })

    it("updates only the image key when URL is omitted", async () => {
      const query = createQuery([
        {
          ...userRecord,
          imageKey: "avatars/test.png",
        },
      ])

      mockDb.update.mockReturnValue(query)

      await UserRepository.update(userId, {
        image: {
          key: "avatars/test.png",
        },
      })

      expect(query.set).toHaveBeenCalledWith({
        imageKey: "avatars/test.png",
      })
    })

    it("returns null when user does not exist", async () => {
      const query = createQuery([])
      mockDb.update.mockReturnValue(query)

      const result = await UserRepository.update(userId, {
        name: "Updated User",
      })

      expect(result).toBeNull()
    })
  })

  describe("updateRole", () => {
    it("updates user role", async () => {
      const updatedUser = {
        ...userRecord,
        role: "ADMIN" as const,
      }

      const query = createQuery([updatedUser])
      mockDb.update.mockReturnValue(query)

      const result = await UserRepository.updateRole(userId, "ADMIN")

      expect(query.set).toHaveBeenCalledWith({
        role: "ADMIN",
      })

      expect(result).toEqual({
        user: updatedUser,
        profile: null,
      })
    })

    it("returns null when user does not exist", async () => {
      const query = createQuery([])
      mockDb.update.mockReturnValue(query)

      const result = await UserRepository.updateRole(userId, "ADMIN")

      expect(result).toBeNull()
    })
  })

  describe("delete", () => {
    it("deletes user by ID", async () => {
      const query = createQuery([{ id: userId }])
      mockDb.delete.mockReturnValue(query)

      await expect(UserRepository.delete(userId)).resolves.toBe(true)

      expect(mockDb.delete).toHaveBeenCalledOnce()
      expect(query.where).toHaveBeenCalledOnce()
      expect(query.returning).toHaveBeenCalledWith({
        id: user.id,
      })
    })

    it("returns false when user does not exist", async () => {
      const query = createQuery([])
      mockDb.delete.mockReturnValue(query)

      await expect(UserRepository.delete(userId)).resolves.toBe(false)

      expect(mockDb.delete).toHaveBeenCalledOnce()
      expect(query.where).toHaveBeenCalledOnce()
      expect(query.returning).toHaveBeenCalledWith({
        id: user.id,
      })
    })
  })
})
