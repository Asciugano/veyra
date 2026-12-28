import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Request, Response } from "express"

const {
  mockGetAll,
  mockGetById,
  mockAdd,
  mockRemove,
  mockUpdateRole,
  mockUpdateStatus,
} = vi.hoisted(() => ({
  mockGetAll: vi.fn(),
  mockGetById: vi.fn(),
  mockAdd: vi.fn(),
  mockRemove: vi.fn(),
  mockUpdateRole: vi.fn(),
  mockUpdateStatus: vi.fn(),
}))

vi.mock("../../../src/services/partecipants.service.ts", () => ({
  PartecipantsService: class {
    getAllPartecipants = mockGetAll
    getPartecipantById = mockGetById
    addPartecipant = mockAdd
    removePartecipant = mockRemove
    updatePartecipantRole = mockUpdateRole
    updatePartecipantStatus = mockUpdateStatus
  },
}))

import {
  getPartecipantById,
  getPartecipants,
  addPartecipant,
  removePartecipant,
  updatePartecipantRole,
  updatePartecipantStatus,
} from "../../../src/controllers/partecipants.controller.ts"

function createResponse() {
  const res = {
    status: vi.fn(),
    json: vi.fn(),
    send: vi.fn(),
  }

  res.status.mockReturnValue(res)
  res.json.mockReturnValue(res)
  res.send.mockReturnValue(res)

  return res as unknown as Response & typeof res
}

function createRequest<T extends Record<string, string>>(
  params: T,
  body: unknown = {}
) {
  return {
    params,
    body,
  } as Request<T>
}

const partecipant = {
  id: "partecipant-1",
  meetingId: "meeting-1",
  userId: "user-1",
  role: "HOST",
  status: "WAITING",
}

describe("PartecipantsController", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("getPartecipantById", () => {
    it("should return partecipant", async () => {
      mockGetById.mockResolvedValue(partecipant)

      const req = createRequest({
        meetingId: "meeting-1",
        userId: "user-1",
      })
      const res = createResponse()

      await getPartecipantById(req, res)

      expect(mockGetById).toHaveBeenCalledWith("meeting-1", "user-1")
      expect(res.json).toHaveBeenCalledWith(partecipant)
    })

    it("should return 404 when partecipant does not exist", async () => {
      mockGetById.mockResolvedValue(null)

      const res = createResponse()

      await getPartecipantById(
        createRequest({
          meetingId: "meeting-1",
          userId: "user-1",
        }),
        res
      )

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to retrive the requested partecipants",
      })
    })
  })

  describe("getPartecipants", () => {
    it("should return all partecipants", async () => {
      mockGetAll.mockResolvedValue([partecipant])

      const res = createResponse()

      await getPartecipants(createRequest({ meetingId: "meeting-1" }), res)

      expect(mockGetAll).toHaveBeenCalledWith("meeting-1")
      expect(res.json).toHaveBeenCalledWith([partecipant])
    })

    it("should return an empty array when no partecipants exist", async () => {
      mockGetAll.mockResolvedValue([])

      const res = createResponse()

      await getPartecipants(createRequest({ meetingId: "meeting-1" }), res)

      expect(res.json).toHaveBeenCalledWith([])
    })
  })

  describe("addPartecipant", () => {
    const validBody = {
      userId: "user-2",
      role: "PARTECIPANT",
      status: "INVITED",
    }

    it("should add a partecipant and return 201", async () => {
      mockAdd.mockResolvedValue(partecipant)

      const res = createResponse()

      await addPartecipant(
        createRequest({ meetingId: "meeting-1" }, validBody),
        res
      )

      expect(mockAdd).toHaveBeenCalledWith(
        "meeting-1",
        expect.objectContaining({ userId: "user-2" })
      )
      expect(res.status).toHaveBeenCalledWith(201)
      expect(res.json).toHaveBeenCalledWith(partecipant)
    })

    it("should return 400 when data is invalid", async () => {
      const res = createResponse()

      await addPartecipant(createRequest({ meetingId: "meeting-1" }, {}), res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Invalid Data",
          errors: expect.any(Array),
        })
      )
      expect(mockAdd).not.toHaveBeenCalled()
    })

    it("should return 500 when repository cannot add partecipant", async () => {
      mockAdd.mockResolvedValue(null)

      const res = createResponse()

      await addPartecipant(
        createRequest({ meetingId: "meeting-1" }, validBody),
        res
      )

      expect(res.status).toHaveBeenCalledWith(500)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to add this partecipant",
      })
    })
  })

  describe("removePartecipant", () => {
    const params = {
      meetingId: "meeting-1",
      userId: "user-1",
    }

    it("should remove partecipant and return 204", async () => {
      mockRemove.mockResolvedValue(true)

      const res = createResponse()

      await removePartecipant(createRequest(params), res)

      expect(mockRemove).toHaveBeenCalledWith("meeting-1", "user-1")
      expect(res.status).toHaveBeenCalledWith(204)
      expect(res.send).toHaveBeenCalled()
    })

    it("should return 404 when partecipant cannot be removed", async () => {
      mockRemove.mockResolvedValue(false)

      const res = createResponse()

      await removePartecipant(createRequest(params), res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to remove the requested partecipant",
      })
    })
  })

  describe("updatePartecipantRole", () => {
    const params = {
      meetingId: "meeting-1",
      userId: "user-1",
    }

    it("should update partecipant role", async () => {
      mockUpdateRole.mockResolvedValue(partecipant)

      const res = createResponse()

      await updatePartecipantRole(createRequest(params, "CO_HOST"), res)

      expect(mockUpdateRole).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        "CO_HOST"
      )
      expect(res.json).toHaveBeenCalledWith(partecipant)
    })

    it("should return 400 when role is invalid", async () => {
      const res = createResponse()

      await updatePartecipantRole(createRequest(params, "INVALID_ROLE"), res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Invalid role",
          errors: expect.any(Array),
        })
      )
      expect(mockUpdateRole).not.toHaveBeenCalled()
    })

    it("should return 404 when partecipant does not exist", async () => {
      mockUpdateRole.mockResolvedValue(null)

      const res = createResponse()

      await updatePartecipantRole(createRequest(params, "CO_HOST"), res)

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })

  describe("updatePartecipantStatus", () => {
    const params = {
      meetingId: "meeting-1",
      userId: "user-1",
    }

    it("should update partecipant status", async () => {
      mockUpdateStatus.mockResolvedValue(partecipant)

      const res = createResponse()

      await updatePartecipantStatus(createRequest(params, "JOINED"), res)

      expect(mockUpdateStatus).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        "JOINED"
      )
      expect(res.json).toHaveBeenCalledWith(partecipant)
    })

    it("should return 400 when status is invalid", async () => {
      const res = createResponse()

      await updatePartecipantStatus(
        createRequest(params, "INVALID_STATUS"),
        res
      )

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          message: "Invalid status",
          errors: expect.any(Array),
        })
      )
      expect(mockUpdateStatus).not.toHaveBeenCalled()
    })

    it("should return 404 when partecipant does not exist", async () => {
      mockUpdateStatus.mockResolvedValue(null)

      const res = createResponse()

      await updatePartecipantStatus(createRequest(params, "JOINED"), res)

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })
})
