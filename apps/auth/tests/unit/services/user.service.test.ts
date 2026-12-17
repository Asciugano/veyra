import { beforeEach, describe, expect, it, vi } from "vitest"

import { createUserService } from "../../../src/services/user.service.ts"
import type { UserRepository } from "../../../src/interfaces/user.repository.interface.ts"

const repository: UserRepository = {
  findAll: vi.fn(),
  findById: vi.fn(),
  updateRole: vi.fn(),
  update: vi.fn(),
  delete: vi.fn(),
}

const service = createUserService(repository)

const userId = "user-test-123"

const userWithProfile = {
  user: {
    id: userId,
    name: "Test User",
    email: "test@example.test",
    emailVerified: false,
    image: null,
    imageKey: null,
    role: "USER" as const,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  profile: null,
}

describe("UserService", () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe("getAllUsers", () => {
    it("returns all users", async () => {
      vi.mocked(repository.findAll).mockResolvedValue([userWithProfile])

      const result = await service.getAllUsers()

      expect(repository.findAll).toHaveBeenCalledOnce()
      expect(result).toEqual([userWithProfile])
    })

    it("returns an empty array when no users exist", async () => {
      vi.mocked(repository.findAll).mockResolvedValue([])

      const result = await service.getAllUsers()

      expect(result).toEqual([])
    })
  })

  describe("getUserById", () => {
    it("returns user when found", async () => {
      vi.mocked(repository.findById).mockResolvedValue(userWithProfile)

      const result = await service.getUserById(userId)

      expect(repository.findById).toHaveBeenCalledWith(userId)
      expect(result).toEqual(userWithProfile)
    })

    it("returns null when user does not exist", async () => {
      vi.mocked(repository.findById).mockResolvedValue(null)

      const result = await service.getUserById(userId)

      expect(result).toBeNull()
    })
  })

  describe("updateUserRole", () => {
    it("updates user role", async () => {
      const updatedUser = {
        ...userWithProfile,
        user: {
          ...userWithProfile.user,
          role: "ADMIN" as const,
        },
      }

      vi.mocked(repository.updateRole).mockResolvedValue(updatedUser)

      const result = await service.updateUserRole(userId, "ADMIN")

      expect(repository.updateRole).toHaveBeenCalledWith(userId, "ADMIN")

      expect(result).toEqual(updatedUser)
    })

    it("returns null when user does not exist", async () => {
      vi.mocked(repository.updateRole).mockResolvedValue(null)

      const result = await service.updateUserRole(userId, "ADMIN")

      expect(result).toBeNull()
    })
  })

  describe("updateUser", () => {
    it("updates user data", async () => {
      const data = {
        name: "Updated User",
      }

      const updatedUser = {
        ...userWithProfile,
        user: {
          ...userWithProfile.user,
          name: "Updated User",
        },
      }

      vi.mocked(repository.update).mockResolvedValue(updatedUser)

      const result = await service.updateUser(userId, data)

      expect(repository.update).toHaveBeenCalledWith(userId, data)

      expect(result).toEqual(updatedUser)
    })

    it("returns null when user does not exist", async () => {
      vi.mocked(repository.update).mockResolvedValue(null)

      const result = await service.updateUser(userId, {
        name: "Updated User",
      })

      expect(result).toBeNull()
    })
  })

  describe("deleteUser", () => {
    it("deletes user", async () => {
      vi.mocked(repository.delete).mockResolvedValue(true)

      await expect(service.deleteUser(userId)).resolves.toBe(true)

      expect(repository.delete).toHaveBeenCalledWith(userId)
      expect(repository.delete).toHaveBeenCalledOnce()
    })

    it("fail to delete user", async () => {
      vi.mocked(repository.delete).mockResolvedValue(false)

      await expect(service.deleteUser(userId)).resolves.toBe(false)

      expect(repository.delete).toHaveBeenCalledWith(userId)
      expect(repository.delete).toHaveBeenCalledOnce()
    })
  })
})
