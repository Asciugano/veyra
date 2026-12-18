import { beforeEach, describe, expect, it, vi } from "vitest"
import { UserRepository } from "../../../src/repositories/user.repository.ts"
import { user } from "@workspace/db-auth"

const { mockDb } = vi.hoisted(() => ({
  mockDb: {
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    transaction: vi.fn(),
  },
}))

function mockTransaction({
  updatedUser = userRecord,
  updateResult = true,
  finalResult = userWithProfile,
}: {
  updatedUser?: Record<string, unknown>
  updateResult?: boolean
  finalResult?: unknown
} = {}) {
  const updateQuery = createQuery(updateResult ? [updatedUser] : [])

  const finalQuery = createQuery(finalResult == null ? [] : [finalResult])

  const insertQuery = {
    values: vi.fn(),
    onConflictDoUpdate: vi.fn(),
  }

  insertQuery.values.mockReturnValue(insertQuery)
  insertQuery.onConflictDoUpdate.mockReturnValue(insertQuery)

  const tx = {
    update: vi.fn().mockReturnValue(updateQuery),
    insert: vi.fn().mockReturnValue(insertQuery),
    select: vi.fn().mockReturnValue(finalQuery),
  }

  mockDb.transaction.mockImplementation(
    async (callback: (transaction: typeof tx) => Promise<unknown>) =>
      callback(tx)
  )

  return { tx, updateQuery, finalQuery, insertQuery }
}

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

  describe("update", () => {
    it("updates user and profile with all fields and image", async () => {
      const updatedUser = {
        ...userRecord,
        name: "Updated User",
        image: "https://example.test/avatar.png",
        imageKey: "avatar-key",
      }

      const { tx, updateQuery, insertQuery } = mockTransaction({
        updatedUser,
      })

      const result = await UserRepository.update(userId, {
        name: "Updated User",
        image: {
          url: "https://example.test/avatar.png",
          key: "avatar-key",
        },
        displayName: "Updated Display",
        bio: "Updated bio",
        timezone: "Europe/London",
      })

      expect(mockDb.transaction).toHaveBeenCalledOnce()
      expect(tx.update).toHaveBeenCalledOnce()

      expect(updateQuery.set).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Updated User",
          image: "https://example.test/avatar.png",
          imageKey: "avatar-key",
        })
      )

      expect(tx.insert).toHaveBeenCalledOnce()
      expect(insertQuery.values).toHaveBeenCalledWith({
        userId,
        displayName: "Updated Display",
        bio: "Updated bio",
        timezone: "Europe/London",
      })

      expect(insertQuery.onConflictDoUpdate).toHaveBeenCalledOnce()
      expect(tx.select).toHaveBeenCalledOnce()
      expect(result).toEqual(userWithProfile)
    })

    it("updates user without image or profile fields", async () => {
      const { tx } = mockTransaction()

      const result = await UserRepository.update(userId, {
        name: "Updated User",
      })

      expect(tx.update).toHaveBeenCalledOnce()
      expect(tx.insert).not.toHaveBeenCalled()
      expect(tx.select).toHaveBeenCalledOnce()
      expect(result).toEqual(userWithProfile)
    })

    it("updates only the image URL", async () => {
      const { updateQuery, tx } = mockTransaction()

      await UserRepository.update(userId, {
        image: {
          url: "https://example.test/avatar.png",
        },
      })

      expect(updateQuery.set).toHaveBeenCalledWith(
        expect.objectContaining({
          image: "https://example.test/avatar.png",
        })
      )

      expect(updateQuery.set.mock.calls[0]![0]).not.toHaveProperty("imageKey")

      expect(tx.insert).not.toHaveBeenCalled()
    })

    it("updates only the image key", async () => {
      const { updateQuery } = mockTransaction()

      await UserRepository.update(userId, {
        image: {
          key: "avatar-key",
        },
      })

      expect(updateQuery.set).toHaveBeenCalledWith(
        expect.objectContaining({
          imageKey: "avatar-key",
        })
      )

      expect(updateQuery.set.mock.calls[0]![0]).not.toHaveProperty("image")
    })

    it("does not update profile when profile fields are undefined", async () => {
      const { tx } = mockTransaction()

      await UserRepository.update(userId, {
        image: {},
      })

      expect(tx.insert).not.toHaveBeenCalled()
      expect(tx.update).toHaveBeenCalledOnce()
      expect(tx.select).toHaveBeenCalledOnce()
    })

    it("returns null when user does not exist", async () => {
      const { tx } = mockTransaction({
        updateResult: false,
      })

      const result = await UserRepository.update(userId, {
        name: "Updated User",
        displayName: "Updated Display",
      })

      expect(result).toBeNull()
      expect(tx.update).toHaveBeenCalledOnce()
      expect(tx.insert).not.toHaveBeenCalled()
      expect(tx.select).not.toHaveBeenCalled()
    })

    it("skips profile update when profile data is empty", async () => {
      const { tx } = mockTransaction()

      await UserRepository.update(userId, {
        name: "Updated User",
        displayName: undefined,
        bio: undefined,
        timezone: undefined,
      })

      expect(tx.update).toHaveBeenCalledOnce()
      expect(tx.insert).not.toHaveBeenCalled()
      expect(tx.select).toHaveBeenCalledOnce()
    })

    it("returns null when the user is not found after the update", async () => {
      const { tx, finalQuery } = mockTransaction({
        finalResult: null,
      })

      const result = await UserRepository.update(userId, {
        name: "Updated User",
      })

      expect(tx.select).toHaveBeenCalledOnce()

      expect(finalQuery.then).toBeDefined()

      expect(result).toBeNull()
    })
  })
})
