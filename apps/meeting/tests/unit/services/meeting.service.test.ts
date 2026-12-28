import { describe, it, expect, vi, beforeEach } from "vitest"
import type {
  CreateMeetingInput,
  Meeting,
  MeetingResponse,
  MeetingsResponse,
  UpdateMeetingInput,
} from "@workspace/types"
import type { MeetingRepository } from "../../../src/interfaces/meeting.repository.interface.ts"
import { MeetingService } from "../../../src/services/meeting.service.ts"

describe("MeetingService", () => {
  const repository = {
    findAll: vi.fn(),
    findById: vi.fn(),
    findAllForUser: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  } as unknown as MeetingRepository

  const service = new MeetingService(repository)

  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("createMeeting", () => {
    it("should create a meeting with a generated UUIDv7 roomName", async () => {
      const data = {
        hostId: "user-1",
      } as CreateMeetingInput

      const response = {
        meeting: {
          id: "meeting-1",
          roomName: "veyra-test",
        },
        settings: null,
      } as unknown as MeetingResponse

      vi.mocked(repository.create).mockResolvedValue(response)

      const result = await service.createMeeting(data)

      expect(repository.create).toHaveBeenCalledOnce()

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          hostId: "user-1",
          roomName: expect.stringMatching(
            /^veyra-[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
          ),
        })
      )

      expect(result).toBe(response)
    })

    it("should generate a roomName when roomName is undefined", async () => {
      const data = {
        hostId: "user-1",
        roomName: undefined,
      } as unknown as CreateMeetingInput

      vi.mocked(repository.create).mockResolvedValue(null)

      await service.createMeeting(data)

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          roomName: expect.stringMatching(/^veyra-/),
        })
      )
    })

    it("should generate a roomName when roomName is empty", async () => {
      const data = {
        hostId: "user-1",
        roomName: "",
      } as unknown as CreateMeetingInput

      vi.mocked(repository.create).mockResolvedValue(null)

      await service.createMeeting(data)

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          roomName: expect.stringMatching(/^veyra-/),
        })
      )
    })

    it("should preserve the provided roomName", async () => {
      const data = {
        hostId: "user-1",
        roomName: "custom-room",
      } as unknown as CreateMeetingInput

      vi.mocked(repository.create).mockResolvedValue(null)

      await service.createMeeting(data)

      expect(repository.create).toHaveBeenCalledWith(
        expect.objectContaining({
          roomName: "custom-room",
        })
      )
    })

    it("should not mutate the original input data", async () => {
      const data = {
        hostId: "user-1",
        roomName: undefined,
      } as unknown as CreateMeetingInput

      const originalData = { ...data }

      vi.mocked(repository.create).mockResolvedValue(null)

      await service.createMeeting(data)

      expect(data).toEqual(originalData)
    })

    it("should pass a new object to the repository", async () => {
      const data = {
        hostId: "user-1",
      } as CreateMeetingInput

      vi.mocked(repository.create).mockResolvedValue(null)

      await service.createMeeting(data)

      expect(repository.create).toHaveBeenCalledOnce()

      const repositoryData = vi.mocked(repository.create).mock.calls[0]?.[0]

      expect(repositoryData).not.toBe(data)
      expect(repositoryData).toEqual(
        expect.objectContaining({
          hostId: "user-1",
          roomName: expect.stringMatching(/^veyra-/),
        })
      )
    })

    it("should return null when repository creation fails", async () => {
      const data = {
        hostId: "user-1",
      } as CreateMeetingInput

      vi.mocked(repository.create).mockResolvedValue(null)

      const result = await service.createMeeting(data)

      expect(result).toBeNull()
    })

    it("should propagate repository errors", async () => {
      const error = new Error("Database error")

      vi.mocked(repository.create).mockRejectedValue(error)

      await expect(
        service.createMeeting({
          hostId: "user-1",
        } as CreateMeetingInput)
      ).rejects.toThrow(error)
    })
  })

  describe("getAllMeetingForUser", () => {
    const meetingsResponse: MeetingsResponse = {
      data: [
        {
          meeting: { id: "meeting-1" },
          settings: null,
        },
      ] as MeetingResponse[],
      pagination: {
        page: 1,
        limit: 10,
        total: 1,
        totalPages: 1,
        hasNextPage: false,
        hasPreviousPage: false,
      },
    }

    it("should return meetings belonging to the user", async () => {
      vi.mocked(repository.findAllForUser).mockResolvedValue(meetingsResponse)

      const result = await service.getAllMeetingForUser("user-1")

      expect(repository.findAllForUser).toHaveBeenCalledOnce()
      expect(repository.findAllForUser).toHaveBeenCalledWith(
        "user-1",
        undefined
      )
      expect(result).toBe(meetingsResponse)
    })

    it("should return an empty paginated response when the user has no meetings", async () => {
      const emptyResponse: MeetingsResponse = {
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

      vi.mocked(repository.findAllForUser).mockResolvedValue(emptyResponse)

      const result = await service.getAllMeetingForUser("user-1")

      expect(result).toEqual(emptyResponse)
      expect(result.data).toHaveLength(0)
      expect(result.pagination.total).toBe(0)
    })

    it("should pass query parameters to repository", async () => {
      const query = {
        page: 2,
        limit: 20,
        sortBy: "scheduledAt",
        sortOrder: "desc",
        search: "standup",
      } as const

      vi.mocked(repository.findAllForUser).mockResolvedValue(meetingsResponse)

      const result = await service.getAllMeetingForUser("user-1", query)

      expect(repository.findAllForUser).toHaveBeenCalledWith("user-1", query)
      expect(result).toBe(meetingsResponse)
    })

    it("should propagate repository errors", async () => {
      const error = new Error("Database error")

      vi.mocked(repository.findAllForUser).mockRejectedValue(error)

      await expect(service.getAllMeetingForUser("user-1")).rejects.toThrow(
        error
      )
    })
  })

  describe("getAllMeetings", () => {
    it("should return all meetings", async () => {
      const meetings = [{ id: "meeting-1" }] as unknown as Meeting[]

      vi.mocked(repository.findAll).mockResolvedValue(meetings)

      const result = await service.getAllMeetings()

      expect(repository.findAll).toHaveBeenCalledOnce()
      expect(result).toBe(meetings)
    })

    it("should return an empty array when no meetings exist", async () => {
      vi.mocked(repository.findAll).mockResolvedValue([])

      const result = await service.getAllMeetings()

      expect(result).toEqual([])
    })

    it("should propagate repository errors", async () => {
      const error = new Error("Database error")

      vi.mocked(repository.findAll).mockRejectedValue(error)

      await expect(service.getAllMeetings()).rejects.toThrow(error)
    })
  })

  describe("getMeetingById", () => {
    it("should return the requested meeting", async () => {
      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      } as unknown as MeetingResponse

      vi.mocked(repository.findById).mockResolvedValue(meeting)

      const result = await service.getMeetingById("meeting-1")

      expect(repository.findById).toHaveBeenCalledOnce()
      expect(repository.findById).toHaveBeenCalledWith("meeting-1")
      expect(result).toBe(meeting)
    })

    it("should return null when meeting does not exist", async () => {
      vi.mocked(repository.findById).mockResolvedValue(null)

      const result = await service.getMeetingById("missing")

      expect(result).toBeNull()
    })

    it("should propagate repository errors", async () => {
      const error = new Error("Database error")

      vi.mocked(repository.findById).mockRejectedValue(error)

      await expect(service.getMeetingById("meeting-1")).rejects.toThrow(error)
    })
  })

  describe("updateMeeting", () => {
    it("should update the requested meeting", async () => {
      const data = {
        title: "Updated meeting",
      } as UpdateMeetingInput

      const meeting = {
        meeting: { id: "meeting-1" },
        settings: null,
      } as unknown as MeetingResponse

      vi.mocked(repository.update).mockResolvedValue(meeting)

      const result = await service.updateMeeting("meeting-1", data)

      expect(repository.update).toHaveBeenCalledOnce()
      expect(repository.update).toHaveBeenCalledWith("meeting-1", data)
      expect(result).toBe(meeting)
    })

    it("should return null when meeting does not exist", async () => {
      vi.mocked(repository.update).mockResolvedValue(null)

      const result = await service.updateMeeting("missing", {
        maxParticipants: 34,
      })

      expect(result).toBeNull()
    })

    it("should propagate repository errors", async () => {
      const error = new Error("Database error")

      vi.mocked(repository.update).mockRejectedValue(error)

      await expect(
        service.updateMeeting("meeting-1", {
          title: "Updated meeting",
        })
      ).rejects.toThrow(error)
    })
  })

  describe("deleteMeeting", () => {
    it("should return true when meeting is deleted", async () => {
      vi.mocked(repository.delete).mockResolvedValue(true)

      const result = await service.deleteMeeting("meeting-1")

      expect(repository.delete).toHaveBeenCalledOnce()
      expect(repository.delete).toHaveBeenCalledWith("meeting-1")
      expect(result).toBe(true)
    })

    it("should return false when meeting does not exist", async () => {
      vi.mocked(repository.delete).mockResolvedValue(false)

      const result = await service.deleteMeeting("missing")

      expect(result).toBe(false)
    })

    it("should propagate repository errors", async () => {
      const error = new Error("Database error")

      vi.mocked(repository.delete).mockRejectedValue(error)

      await expect(service.deleteMeeting("meeting-1")).rejects.toThrow(error)
    })
  })
})
