import { beforeEach, describe, expect, it, vi } from "vitest"

import type { Request } from "express"
import { UserRepository } from "../../src/repositories/user.repository.ts"
import { UserService } from "../../src/services/user.service.ts"

import type { User, UserProfile } from "@workspace/types"
import {
  deleteMe,
  getMe,
  getUserById,
  updateMe,
  updateUser,
} from "../../src/controllers/users.controller.ts"

vi.mock("../../src/repositories/user.repository.ts", () => ({
  UserRepository: {
    delete: vi.fn(),
    update: vi.fn(),
  },
}))

vi.mock("../../src/services/user.service.ts", () => ({
  UserService: {
    getUserById: vi.fn(),
    getFullUserById: vi.fn(),
    updateUser: vi.fn(),
  },
}))

const userId = "user-test-123"
const mockUser = {
  id: userId,
  name: "Test User",
  email: "test@example.test",
  emailVerified: false,
  image: null,
  imageKey: null,
  role: "USER" as const,
  createdAt: new Date(),
  updatedAt: new Date(),
} as User

const mockProfile = {
  id: "test-profile",
  userId: userId,
  displayName: "Test",
  bio: "Lorem ipsum",
  timezone: "UTC",
  createdAt: new Date(),
  updatedAt: new Date(),
} as UserProfile

const mockUserWithProfile = {
  user: mockUser,
  profile: mockProfile,
}

function createResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
    send: vi.fn(),
  }

  res.status.mockReturnValue(res)
  res.json.mockReturnValue(res)
  res.send.mockReturnValue(res)

  return res
}

describe("Users controller", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("getMe", () => {
    it("returns user data", async () => {
      const user = {
        user: { id: "user-id", name: "Test User" },
        profile: null,
      }

      vi.mocked(UserService.getUserById).mockResolvedValue(user as never)

      const req = {
        auth: { userId: "user-id" },
      } as never

      const res = createResponse()

      await getMe(req, res as never)

      expect(UserService.getUserById).toHaveBeenCalledWith("user-id")
      expect(res.json).toHaveBeenCalledWith(user)
    })

    it("returns 404 when user does not exist", async () => {
      vi.mocked(UserService.getUserById).mockResolvedValue(null)

      const req = {
        auth: { userId: "user-id" },
      } as never

      const res = createResponse()

      await getMe(req, res as never)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to retrive your data",
      })
    })
  })

  describe("getUserById", () => {
    const userId = "user-123"

    it("returns full user when requester is ADMIN", async () => {
      const fullUser = {
        user: mockUser,
        profile: mockProfile,
      }

      vi.mocked(UserService.getFullUserById).mockResolvedValue(fullUser)

      const req = {
        params: { id: userId },
        auth: {
          userRole: "ADMIN",
        },
      } as never

      const res = createResponse()

      await getUserById(req, res as never)

      expect(UserService.getFullUserById).toHaveBeenCalledWith(userId)
      expect(UserService.getFullUserById).toHaveBeenCalledOnce()

      expect(UserService.getUserById).not.toHaveBeenCalled()

      expect(res.json).toHaveBeenCalledWith(fullUser)
    })

    it("returns standard user when requester is USER", async () => {
      vi.mocked(UserService.getUserById).mockResolvedValue(mockUserWithProfile)

      const req = {
        params: { id: userId },
        auth: {
          userRole: "USER",
        },
      } as never

      const res = createResponse()

      await getUserById(req, res as never)

      expect(UserService.getUserById).toHaveBeenCalledWith(userId)
      expect(UserService.getUserById).toHaveBeenCalledOnce()

      expect(UserService.getFullUserById).not.toHaveBeenCalled()

      expect(res.json).toHaveBeenCalledWith(mockUserWithProfile)
    })

    it("returns 404 when user does not exist", async () => {
      vi.mocked(UserService.getFullUserById).mockResolvedValue(null)

      const req = {
        params: { id: userId },
        auth: {
          userRole: "ADMIN",
        },
      } as never

      const res = createResponse()

      await getUserById(req, res as never)

      expect(UserService.getFullUserById).toHaveBeenCalledWith(userId)

      expect(res.status).toHaveBeenCalledWith(404)

      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to find the requested user",
      })
    })
  })

  describe("deleteMe", () => {
    it("deletes the authenticated user", async () => {
      vi.mocked(UserRepository.delete).mockResolvedValue(true)

      const req = {
        auth: { userId: "user-id" },
      } as never

      const res = createResponse()

      await deleteMe(req, res as never)

      expect(UserRepository.delete).toHaveBeenCalledWith("user-id")
      expect(res.status).toHaveBeenCalledWith(204)
      expect(res.send).toHaveBeenCalled()
    })

    it("returns 404 when user does not exist", async () => {
      vi.mocked(UserRepository.delete).mockResolvedValue(false)

      const req = {
        auth: { userId: "user-id" },
      } as never

      const res = createResponse()

      await deleteMe(req, res as never)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Impossible to delete this user",
      })
    })
  })

  describe("updateMe", () => {
    it("updates user fields", async () => {
      const data = {
        name: "Updated User",
        email: "updated@example.test",
      }

      const updated = {
        user: {
          id: "user-id",
          ...data,
        },
        profile: null,
      }

      vi.mocked(UserRepository.update).mockResolvedValue(updated as never)

      const req = {
        auth: { userId: "user-id" },
        body: data,
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).toHaveBeenCalledWith("user-id", data)
      expect(res.json).toHaveBeenCalledWith(updated)
    })

    it("updates profile fields", async () => {
      const data = {
        displayName: "Updated",
        bio: "Updated biography",
        timezone: "Europe/Rome",
      }

      const updated = {
        user: { id: "user-id", name: "Test User" },
        profile: data,
      }

      vi.mocked(UserRepository.update).mockResolvedValue(updated as never)

      const req = {
        auth: { userId: "user-id" },
        body: data,
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).toHaveBeenCalledWith("user-id", data)
      expect(res.json).toHaveBeenCalledWith(updated)
    })

    it("updates user and profile fields together", async () => {
      const data = {
        name: "Updated User",
        email: "updated@example.test",
        displayName: "Updated",
        bio: "Updated biography",
        timezone: "Europe/Rome",
      }

      const updated = {
        user: {
          id: "user-id",
          name: data.name,
          email: data.email,
        },
        profile: {
          displayName: data.displayName,
          bio: data.bio,
          timezone: data.timezone,
        },
      }

      vi.mocked(UserRepository.update).mockResolvedValue(updated as never)

      const req = {
        auth: { userId: "user-id" },
        body: data,
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).toHaveBeenCalledWith("user-id", data)
      expect(res.json).toHaveBeenCalledWith(updated)
    })

    it("returns 404 when user does not exist", async () => {
      const data = { name: "Updated User" }

      vi.mocked(UserRepository.update).mockResolvedValue(null)

      const req = {
        auth: { userId: "user-id" },
        body: data,
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).toHaveBeenCalledWith("user-id", data)
      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to update the requested user",
      })
    })

    it("rejects an empty body", async () => {
      const req = {
        auth: { userId: "user-id" },
        body: {},
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "Invalid data" })
      )
    })

    it("rejects invalid profile data", async () => {
      const req = {
        auth: { userId: "user-id" },
        body: {
          displayName: "A",
        },
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it("rejects privilege escalation through role", async () => {
      const req = {
        auth: { userId: "user-id" },
        body: {
          name: "Updated User",
          role: "ADMIN",
        },
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ message: "Invalid data" })
      )
    })

    it("rejects privilege escalation through permissions", async () => {
      const req = {
        auth: { userId: "user-id" },
        body: {
          name: "Updated User",
          permissions: ["ADMIN"],
        },
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it("rejects an invalid role value", async () => {
      const req = {
        auth: { userId: "user-id" },
        body: {
          name: "Updated User",
          role: "SUPER_ADMIN",
        },
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it("accepts valid IANA timezones", async () => {
      const data = {
        timezone: "Europe/Rome",
      }

      vi.mocked(UserRepository.update).mockResolvedValue({
        user: { id: "user-id", name: "Test User" },
        profile: { timezone: "Europe/Rome" },
      } as never)

      const req = {
        auth: { userId: "user-id" },
        body: data,
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).toHaveBeenCalledWith("user-id", data)
      expect(res.json).toHaveBeenCalled()
    })

    it("rejects invalid IANA timezones", async () => {
      const req = {
        auth: { userId: "user-id" },
        body: {
          timezone: "Invalid/Timezone",
        },
      } as never

      const res = createResponse()

      await updateMe(req, res as never)

      expect(UserRepository.update).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })
  })

  describe("updateUser", () => {
    it("rejects privilege escalation through role", async () => {
      const req = {
        params: { id: "target-user-id" },
        body: {
          name: "Updated User",
          role: "ADMIN",
        },
      } as never

      const res = createResponse()

      await updateUser(req, res as never)

      expect(UserService.updateUser).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })

    it("rejects an empty body", async () => {
      const req = {
        params: { id: "target-user-id" },
        body: {},
      } as never

      const res = createResponse()

      await updateUser(req, res as never)

      expect(UserService.updateUser).not.toHaveBeenCalled()
      expect(res.status).toHaveBeenCalledWith(400)
    })
  })
})
