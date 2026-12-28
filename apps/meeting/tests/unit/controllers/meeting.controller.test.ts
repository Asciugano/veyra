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

vi.mock("@workspace/types", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@workspace/types")>()

  return {
    ...actual,
    createMeetingSchema: {
      safeParse: mocks.createSafeParse,
    },
    updateMeetingSchema: {
      safeParse: mocks.updateSafeParse,
    },
  }
})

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

import { UserRole, type AuthContext, type UserRoleType } from "@workspace/types"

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

function authenticatedUser(options?: {
  userId?: string
  userRole?: UserRoleType
  authToken?: string
}): AuthContext {
  return {
    userId: options?.userId ?? "user-1",
    userRole: options?.userRole ?? UserRole.USER,
    authToken: options?.authToken ?? "session-token-123",
  }
}

function createRequest(
  options: {
    body?: unknown
    params?: Record<string, string>
    query?: Record<string, unknown>
    auth?: AuthContext | undefined
  } = {}
) {
  const auth = Object.hasOwn(options, "auth")
    ? options.auth
    : authenticatedUser()

  return {
    body: options.body ?? {},
    params: options.params ?? {},
    query: options.query ?? {},
    auth,
  } as unknown as Request
}

describe("MeetingsController", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("createMeeting", () => {
    it("should return 400 when the request body is invalid", async () => {
      const issues = [{ message: "Invalid data" }]

      mocks.createSafeParse.mockReturnValue({
        success: false,
        error: { issues },
      })

      const req = createRequest({
        body: { title: "" },
      })
      const res = createResponse()

      await createMeeting(req, res)

      expect(mocks.createSafeParse).toHaveBeenCalledWith({
        title: "",
      })

      expect(res.status).toHaveBeenCalledWith(400)
      expect(res.json).toHaveBeenCalledWith({
        message: "Invalid data",
        errors: issues,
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

      const user = authenticatedUser({
        userId: "host-1",
      })

      mocks.createSafeParse.mockReturnValue({
        success: true,
        data,
      })

      mocks.create.mockResolvedValue(meeting)

      const req = createRequest({
        body: data,
        auth: user,
      })
      const res = createResponse()

      await createMeeting(req, res)

      expect(mocks.createSafeParse).toHaveBeenCalledWith(data)

      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          ...data,
          hostId: user.userId,
        })
      )

      expect(res.status).toHaveBeenCalledWith(201)
      expect(res.json).toHaveBeenCalledWith(meeting)
    })

    it("should not allow the client to choose another hostId", async () => {
      const data = {
        title: "Test meeting",
        hostId: "another-user",
      }

      const user = authenticatedUser({
        userId: "user-1",
      })

      mocks.createSafeParse.mockReturnValue({
        success: true,
        data,
      })

      mocks.create.mockResolvedValue({
        meeting: { id: "meeting-1" },
        settings: null,
      })

      const req = createRequest({
        body: data,
        auth: user,
      })
      const res = createResponse()

      await createMeeting(req, res)

      expect(mocks.create).toHaveBeenCalledWith(
        expect.objectContaining({
          title: data.title,
          hostId: user.userId,
        })
      )
    })

    it("should return 404 when the service cannot create the meeting", async () => {
      mocks.createSafeParse.mockReturnValue({
        success: true,
        data: {
          title: "Test meeting",
        },
      })

      mocks.create.mockResolvedValue(null)

      const req = createRequest({
        auth: authenticatedUser(),
        body: {
          title: "Test meeting",
        },
      })
      const res = createResponse()

      await createMeeting(req, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to create the meeting",
      })
    })
  })

  describe("getMyMeetings", () => {
    const meetingsResponse = {
      data: [
        { meeting: { id: "meeting-1" }, settings: null },
        { meeting: { id: "meeting-2" }, settings: null },
      ],
      pagination: {
        page: 1,
        limit: 10,
        total: 2,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }

    it("should return the authenticated user's meetings", async () => {
      const user = authenticatedUser({
        userId: "user-123",
      })

      mocks.getAllMeetingForUser.mockResolvedValue(meetingsResponse)

      const req = createRequest({ auth: user })
      const res = createResponse()

      await getMyMeetings(req, res)

      expect(mocks.getAllMeetingForUser).toHaveBeenCalledOnce()
      expect(mocks.getAllMeetingForUser).toHaveBeenCalledWith(
        "user-123",
        expect.anything()
      )
      expect(res.json).toHaveBeenCalledWith(meetingsResponse)
    })

    it("should return an empty paginated result when the user has no meetings", async () => {
      const emptyResponse = {
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      }

      mocks.getAllMeetingForUser.mockResolvedValue(emptyResponse)

      const req = createRequest()
      const res = createResponse()

      await getMyMeetings(req, res)

      expect(mocks.getAllMeetingForUser).toHaveBeenCalledWith(
        "user-1",
        expect.anything()
      )
      expect(res.json).toHaveBeenCalledWith(emptyResponse)
    })

    it("should return 400 when query parameters are invalid", async () => {
      const req = createRequest({
        query: {
          page: "-1",
          limit: "invalid",
        },
      })
      const res = createResponse()

      await getMyMeetings(req, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.getAllMeetingForUser).not.toHaveBeenCalled()
    })

    it("should pass pagination and filters to the service", async () => {
      mocks.getAllMeetingForUser.mockResolvedValue(meetingsResponse)

      const req = createRequest({
        query: {
          page: "2",
          limit: "5",
          sortBy: "createdAt",
          sortOrder: "asc",
          search: "standup",
        },
      })
      const res = createResponse()

      await getMyMeetings(req, res)

      expect(mocks.getAllMeetingForUser).toHaveBeenCalledWith(
        "user-1",
        expect.objectContaining({
          page: 2,
          limit: 5,
          sortBy: "createdAt",
          sortOrder: "asc",
          search: "standup",
        })
      )
    })
  })

  describe("getMeetingById", () => {
    it("should return the requested meeting", async () => {
      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      }

      mocks.getMeetingById.mockResolvedValue(meeting)

      const req = createRequest({
        params: {
          id: "meeting-1",
        },
      })
      const res = createResponse()

      await getMeetingById(req as Request<{ id: string }>, res)

      expect(mocks.getMeetingById).toHaveBeenCalledOnce()
      expect(mocks.getMeetingById).toHaveBeenCalledWith("meeting-1")
      expect(res.json).toHaveBeenCalledWith(meeting)
    })

    it("should return 404 when the meeting does not exist", async () => {
      mocks.getMeetingById.mockResolvedValue(null)

      const req = createRequest({
        params: {
          id: "missing",
        },
      })
      const res = createResponse()

      await getMeetingById(req as Request<{ id: string }>, res)

      expect(mocks.getMeetingById).toHaveBeenCalledWith("missing")

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to find the requested meeting",
      })
    })
  })

  describe("deleteMeeting", () => {
    it("should return 204 when the meeting is deleted", async () => {
      mocks.deleteMeeting.mockResolvedValue(true)

      const req = createRequest({
        params: {
          id: "meeting-1",
        },
      })
      const res = createResponse()

      await deleteMeeting(req as Request<{ id: string }>, res)

      expect(mocks.deleteMeeting).toHaveBeenCalledOnce()
      expect(mocks.deleteMeeting).toHaveBeenCalledWith("meeting-1")

      expect(res.status).toHaveBeenCalledWith(204)
      expect(res.send).toHaveBeenCalledOnce()
      expect(res.json).not.toHaveBeenCalled()
    })

    it("should return 404 when the meeting does not exist", async () => {
      mocks.deleteMeeting.mockResolvedValue(false)

      const req = createRequest({
        params: {
          id: "missing",
        },
      })
      const res = createResponse()

      await deleteMeeting(req as Request<{ id: string }>, res)

      expect(mocks.deleteMeeting).toHaveBeenCalledWith("missing")

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unable to delete this meeting",
      })
    })
  })

  describe("updateMeeting", () => {
    it("should return 400 when the request body is invalid", async () => {
      const issues = [{ message: "Invalid data" }]

      mocks.updateSafeParse.mockReturnValue({
        success: false,
        error: { issues },
      })

      const data = {
        title: "",
      }

      const req = createRequest({
        params: {
          id: "meeting-1",
        },
        body: data,
      })
      const res = createResponse()

      await updateMeeting(req as Request<{ id: string }>, res)

      expect(mocks.updateSafeParse).toHaveBeenCalledWith(data)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.update).not.toHaveBeenCalled()
    })

    it("should update the requested meeting", async () => {
      const data = {
        title: "Updated meeting",
      }

      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      }

      mocks.updateSafeParse.mockReturnValue({
        success: true,
        data,
      })

      mocks.update.mockResolvedValue(meeting)

      const req = createRequest({
        params: {
          id: "meeting-1",
        },
        body: data,
      })
      const res = createResponse()

      await updateMeeting(req as Request<{ id: string }>, res)

      expect(mocks.updateSafeParse).toHaveBeenCalledWith(data)

      expect(mocks.update).toHaveBeenCalledOnce()
      expect(mocks.update).toHaveBeenCalledWith("meeting-1", data)

      expect(res.json).toHaveBeenCalledWith(meeting)
    })

    it("should return 404 when the meeting does not exist", async () => {
      mocks.updateSafeParse.mockReturnValue({
        success: true,
        data: {},
      })

      mocks.update.mockResolvedValue(null)

      const req = createRequest({
        params: {
          id: "missing",
        },
        body: {},
      })
      const res = createResponse()

      await updateMeeting(req as Request<{ id: string }>, res)

      expect(mocks.update).toHaveBeenCalledWith("missing", {})

      expect(res.status).toHaveBeenCalledWith(404)
      expect(res.json).toHaveBeenCalledWith({
        message: "Unaable to update this meeting",
      })
    })
  })

  describe("getAllMeetings", () => {
    it("should return all meetings", async () => {
      const meetings = [
        { meeting: { id: "meeting-1" } },
        { meeting: { id: "meeting-2" } },
      ]

      mocks.getAllMeetings.mockResolvedValue(meetings)

      const req = createRequest({
        auth: authenticatedUser({
          userRole: UserRole.ADMIN,
        }),
      })
      const res = createResponse()

      await getAllMeetings(req, res)

      expect(mocks.getAllMeetings).toHaveBeenCalledOnce()
      expect(res.json).toHaveBeenCalledWith(meetings)
    })

    it("should return an empty array when there are no meetings", async () => {
      mocks.getAllMeetings.mockResolvedValue([])

      const req = createRequest()
      const res = createResponse()

      await getAllMeetings(req, res)

      expect(mocks.getAllMeetings).toHaveBeenCalledOnce()
      expect(res.json).toHaveBeenCalledWith([])
    })
  })
})
