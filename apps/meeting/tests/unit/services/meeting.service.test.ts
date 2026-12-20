import { describe, it, expect, vi, beforeEach } from "vitest"
import type {
  CreateMeetingInput,
  MeetingResponse,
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
    it("should create a meeting with a generated roomName", async () => {
      const data = {
        hostId: "user-1",
        roomName: undefined,
      } as unknown as CreateMeetingInput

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
          roomName: expect.stringMatching(/^veyra-/),
        })
      )
      expect(result).toBe(response)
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

    it("should return null when repository creation fails", async () => {
      const data = {
        hostId: "user-1",
      } as unknown as CreateMeetingInput

      vi.mocked(repository.create).mockResolvedValue(null)

      const result = await service.createMeeting(data)

      expect(result).toBeNull()
    })
  })

  describe("getAllMeetingForUser", () => {
    it("should return meetings belonging to the user", async () => {
      const meetings = [
        { meeting: { id: "meeting-1" }, settings: null },
      ] as unknown as MeetingResponse[]

      vi.mocked(repository.findAllForUser).mockResolvedValue(meetings)

      const result = await service.getAllMeetingForUser("user-1")

      expect(repository.findAllForUser).toHaveBeenCalledWith("user-1")
      expect(result).toBe(meetings)
    })
  })

  describe("getAllMeetings", () => {
    it("should return all meetings", async () => {
      const meetings = [{ id: "meeting-1" }] as never

      vi.mocked(repository.findAll).mockResolvedValue(meetings)

      const result = await service.getAllMeetings()

      expect(repository.findAll).toHaveBeenCalledOnce()
      expect(result).toBe(meetings)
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

      expect(repository.findById).toHaveBeenCalledWith("meeting-1")
      expect(result).toBe(meeting)
    })

    it("should return null when meeting does not exist", async () => {
      vi.mocked(repository.findById).mockResolvedValue(null)

      const result = await service.getMeetingById("missing")

      expect(result).toBeNull()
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
  })

  describe("deleteMeeting", () => {
    it("should return true when meeting is deleted", async () => {
      vi.mocked(repository.delete).mockResolvedValue(true)

      const result = await service.deleteMeeting("meeting-1")

      expect(repository.delete).toHaveBeenCalledWith("meeting-1")
      expect(result).toBe(true)
    })

    it("should return false when meeting does not exist", async () => {
      vi.mocked(repository.delete).mockResolvedValue(false)

      const result = await service.deleteMeeting("missing")

      expect(result).toBe(false)
    })
  })
})
