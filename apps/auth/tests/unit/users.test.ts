import { beforeEach, describe, expect, it, vi } from "vitest"

import { UserRepository } from "../../src/repositories/user.repository.ts"
import { UserService } from "../../src/services/user.service.ts"
import {
  getMe,
  deleteMe,
  updateMe,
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
  },
}))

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

describe("Users controller - missing users", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("getMe should return 404 when user does not exist", async () => {
    vi.mocked(UserService.getUserById).mockResolvedValue(null)

    const req = { auth: { userId: "user-id" } } as never
    const res = createResponse()

    await getMe(req, res as never)

    expect(UserService.getUserById).toHaveBeenCalledWith("user-id")
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      message: "Unable to retrive your data",
    })
  })

  it("deleteMe should return 404 when user does not exist", async () => {
    vi.mocked(UserRepository.delete).mockResolvedValue(false)

    const req = { auth: { userId: "user-id" } } as never
    const res = createResponse()

    await deleteMe(req, res as never)

    expect(UserRepository.delete).toHaveBeenCalledWith("user-id")
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      message: "Impossible to delete this user",
    })
  })

  it("updateMe should return 404 when user does not exist", async () => {
    vi.mocked(UserRepository.update).mockResolvedValue(null)

    const req = {
      auth: { userId: "user-id" },
      body: {},
    } as never
    const res = createResponse()

    await updateMe(req, res as never)

    expect(UserRepository.update).toHaveBeenCalledWith("user-id", {})
    expect(res.status).toHaveBeenCalledWith(404)
    expect(res.json).toHaveBeenCalledWith({
      message: "Unable to update the requested user",
    })
  })
})
