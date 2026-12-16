import { beforeEach, describe, expect, it, vi } from "vitest"
import { createUserService } from "../../../src/services/user.service.ts"
import type { UserRepository } from "../../../src/interfaces/user.repository.interface.ts"

const repository: UserRepository = {
  findById: vi.fn<UserRepository["findById"]>(),
  findAll: vi.fn<UserRepository["findAll"]>(),
  update: vi.fn<UserRepository["update"]>(),
  delete: vi.fn<UserRepository["delete"]>(),
  updateRole: vi.fn<UserRepository["updateRole"]>(),
}

const service = createUserService(repository)

const user = {
  id: "user-123",
} as NonNullable<Awaited<ReturnType<UserRepository["findById"]>>>

describe("UserService", () => {
  beforeEach(() => {
    vi.resetAllMocks()
  })

  describe("getAllUsers", () => {
    it("should return all users", async () => {
      const users = [user] as Awaited<ReturnType<UserRepository["findAll"]>>

      vi.mocked(repository.findAll).mockResolvedValue(users)

      const result = await service.getAllUsers()

      expect(result).toEqual(users)
      expect(repository.findAll).toHaveBeenCalledOnce()
    })
  })

  describe("getUserById", () => {
    it("should return a user by ID", async () => {
      vi.mocked(repository.findById).mockResolvedValue(user)

      const result = await service.getUserById("user-123")

      expect(result).toEqual(user)
      expect(repository.findById).toHaveBeenCalledWith("user-123")
    })

    it("should return null when the user does not exist", async () => {
      vi.mocked(repository.findById).mockResolvedValue(null)

      const result = await service.getUserById("unknown")

      expect(result).toBeNull()
      expect(repository.findById).toHaveBeenCalledWith("unknown")
    })
  })

  describe("updateUserRole", () => {
    it("should update the user's role", async () => {
      vi.mocked(repository.updateRole).mockResolvedValue(user)

      const result = await service.updateUserRole("user-123", "ADMIN")

      expect(result).toEqual(user)
      expect(repository.updateRole).toHaveBeenCalledWith("user-123", "ADMIN")
    })

    it("should return null when the user does not exist", async () => {
      vi.mocked(repository.updateRole).mockResolvedValue(null)

      const result = await service.updateUserRole("unknown", "ADMIN")

      expect(result).toBeNull()
    })
  })

  describe("updateUser", () => {
    it("should update the user's data", async () => {
      const data = { name: "Mario Rossi" }

      vi.mocked(repository.update).mockResolvedValue(user)

      const result = await service.updateUser("user-123", data)

      expect(result).toEqual(user)
      expect(repository.update).toHaveBeenCalledWith("user-123", data)
    })

    it("should return null when the user does not exist", async () => {
      vi.mocked(repository.update).mockResolvedValue(null)

      const result = await service.updateUser("unknown", {
        name: "Mario Rossi",
      })

      expect(result).toBeNull()
    })
  })

  describe("deleteUser", () => {
    it("should delete the user", async () => {
      vi.mocked(repository.delete).mockResolvedValue(undefined)

      await expect(service.deleteUser("user-123")).resolves.toBeUndefined()

      expect(repository.delete).toHaveBeenCalledWith("user-123")
    })
  })
})
