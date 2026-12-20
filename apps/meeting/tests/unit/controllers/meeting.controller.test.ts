import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Request, Response } from "express"

const mocks = vi.hoisted(() => ({
  create: vi.fn(),
  update: vi.fn(),
  getAllMeetingForUser: vi.fn(),
  getAllMeetings: vi.fn(),
  getMeetingById: vi.fn(),
  deleteMeeting: vi.fn(),
  createSafeParse: vi.fn(),
  updateSafeParse: vi.fn(),
}))

vi.mock("@workspace/types", () => ({
  createMeetingSchema: {
    safeParse: mocks.createSafeParse,
  },
  updateMeetingSchema: {
    safeParse: mocks.updateSafeParse,
  },
}))

vi.mock("../../../src/repositories/meeting.repository.ts", () => ({
  MeetingRepository: {},
}))

vi.mock("../../../src/services/meeting.service.ts", () => ({
  MeetingService: class {
    createMeeting = mocks.create
    updateMeeting = mocks.update
    getAllMeetingForUser = mocks.getAllMeetingForUser
    getAllMeetings = mocks.getAllMeetings
    getMeetingById = mocks.getMeetingById
    deleteMeeting = mocks.deleteMeeting
  },
}))

import {
  createMeeting,
  getMyMeetings,
  getMeetingById,
  deleteMeeting,
  updateMeeting,
  getAllMeetings,
} from "../../../src/controllers/meetings.controller.ts"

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

function createRequest(body = {}, params = {}, auth = { userId: "user-1" }) {
  return {
    body,
    params,
    auth,
  } as unknown as Request
}

describe("MeetingsController", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("createMeeting", () => {
    it("should return 400 when data is invalid", async () => {
      mocks.createSafeParse.mockReturnValue({
        success: false,
        error: {
          issues: [{ message: "Invalid data" }],
        },
      })

      const req = createRequest()
      const res = createResponse()

      await createMeeting(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid data",
        errors: [{ message: "Invalid data" }],
      })
      expect(mocks.create).not.toHaveBeenCalled()
    })

    it("should create a meeting using the authenticated user as host", async () => {
      const data = {
        title: "Test meeting",
      }

      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      }

      mocks.createSafeParse.mockReturnValue({
        success: true,
        data,
      })
      mocks.create.mockResolvedValue(meeting)

      const req = createRequest()
      const res = createResponse()

      await createMeeting(req, res)

      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          hostId: "user-1",
        })
      )
      expect(res.status).toHaveBeenCalledWith(201)
      expect(res.json).toHaveBeenCalledWith(meeting)
    })

    it("should preserve the provided hostId", async () => {
      const data = {
        hostId: "another-user",
      }

      mocks.createSafeParse.mockReturnValue({
        success: true,
        data,
      })
      mocks.create.mockResolvedValue({ meeting: { id: "meeting-1" } })

      const req = createRequest()
      const res = createResponse()

      await createMeeting(req, res)

      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          hostId: "another-user",
        })
      )
    })

    it("should return 404 when creation fails", async () => {
      mocks.createSafeParse.mockReturnValue({
        success: true,
        data: {},
      })
      mocks.create.mockResolvedValue(null)

      const req = createRequest()
      const res = createResponse()

      await createMeeting(req, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to create the meeting",
      })
    })
  })

  describe("getMyMeetings", () => {
    it("should return the authenticated user's meetings", async () => {
      const meetings = [{ meeting: { id: "meeting-1" } }]

      mocks.getAllMeetingForUser.mockResolvedValue(meetings)

      const req = createRequest()
      const res = createResponse()

      await getMyMeetings(req, res)

      expect(mocks.getAllMeetingForUser).toHaveBeenCalledWith("user-1")
      expect(res.json).toHaveBeenCalledWith(meetings)
    })
  })

  describe("getMeetingById", () => {
    it("should return the requested meeting", async () => {
      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      }

      mocks.getMeetingById.mockResolvedValue(meeting)

      const req = createRequest({}, { id: "meeting-1" })
      const res = createResponse()

      await getMeetingById(req as Request<{ id: string }>, res)

      expect(mocks.getMeetingById).toHaveBeenCalledWith("meeting-1")
      expect(res.json).toHaveBeenCalledWith(meeting)
    })

    it("should return 404 when meeting does not exist", async () => {
      mocks.getMeetingById.mockResolvedValue(null)

      const req = createRequest({}, { id: "missing" })
      const res = createResponse()

      await getMeetingById(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to find the requested meeting",
      })
    })
  })

  describe("deleteMeeting", () => {
    it("should return 204 when meeting is deleted", async () => {
      mocks.deleteMeeting.mockResolvedValue(true)

      const req = createRequest({}, { id: "meeting-1" })
      const res = createResponse()

      await deleteMeeting(req as Request<{ id: string }>, res)

      expect(mocks.deleteMeeting).toHaveBeenCalledWith("meeting-1")
      expect(res.status).toHaveBeenCalledWith(204)
      expect(res.send).toHaveBeenCalledOnce()
    })

    it("should return 404 when meeting does not exist", async () => {
      mocks.deleteMeeting.mockResolvedValue(false)

      const req = createRequest({}, { id: "missing" })
      const res = createResponse()

      await deleteMeeting(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to delete this meeting",
      })
    })
  })

  describe("updateMeeting", () => {
    it("should return 400 when data is invalid", async () => {
      mocks.updateSafeParse.mockReturnValue({
        success: false,
        error: {
          issues: [{ message: "Invalid data" }],
        },
      })

      const req = createRequest({}, { id: "meeting-1" })
      const res = createResponse()

      await updateMeeting(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.update).not.toHaveBeenCalled()
    })

    it("should update the meeting", async () => {
      const data = { title: "Updated meeting" }
      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      }

      mocks.updateSafeParse.mockReturnValue({
        success: true,
        data,
      })
      mocks.update.mockResolvedValue(meeting)

      const req = createRequest({}, { id: "meeting-1" })
      const res = createResponse()

      await updateMeeting(req as Request<{ id: string }>, res)

      expect(mocks.update).toHaveBeenCalledWith("meeting-1", data)
      expect(res.json).toHaveBeenCalledWith(meeting)
    })

    it("should return 404 when meeting does not exist", async () => {
      mocks.updateSafeParse.mockReturnValue({
        success: true,
        data: {},
      })
      mocks.update.mockResolvedValue(null)

      const req = createRequest({}, { id: "missing" })
      const res = createResponse()

      await updateMeeting(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unaable to update this meeting",
      })
    })
  })

  describe("getAllMeetings", () => {
    it("should return all meetings", async () => {
      const meetings = [{ id: "meeting-1" }]

      mocks.getAllMeetings.mockResolvedValue(meetings)

      const req = createRequest()
      const res = createResponse()

      await getAllMeetings(req, res)

      expect(mocks.getAllMeetings).toHaveBeenCalledOnce()
      expect(res.json).toHaveBeenCalledWith(meetings)
    })
  })
})
