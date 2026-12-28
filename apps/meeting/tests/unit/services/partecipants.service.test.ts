import { describe, it, expect, vi, beforeEach } from "vitest"
import type {
  MeetingPartecipant,
  MeetingPartecipantRoleType,
  MeetingPartecipantStatusType,
} from "@workspace/db-meetings"
import type { CreateMeetingPartecipantInput } from "@workspace/types"
import type { PartecipantRepository } from "../../../src/interfaces/partecipants.repository.interface.ts"
import { PartecipantsService } from "../../../src/services/partecipants.service.ts"

const repository: PartecipantRepository = {
  getAll: vi.fn(),
  getById: vi.fn(),
  add: vi.fn(),
  remove: vi.fn(),
  updateRole: vi.fn(),
  updateStatus: vi.fn(),
}

const service = new PartecipantsService(repository)

const partecipant = {
  id: "partecipant-1",
  meetingId: "meeting-1",
  userId: "user-1",
  role: "HOST",
  status: "JOINED",
} as MeetingPartecipant

describe("PartecipantsService", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("getAllPartecipants", () => {
    it("should return all partecipants", async () => {
      vi.mocked(repository.getAll).mockResolvedValue([partecipant])

      await expect(service.getAllPartecipants("meeting-1")).resolves.toEqual([
        partecipant,
      ])

      expect(repository.getAll).toHaveBeenCalledWith("meeting-1")
    })

    it("should return an empty array when no partecipants exist", async () => {
      vi.mocked(repository.getAll).mockResolvedValue([])

      await expect(service.getAllPartecipants("meeting-1")).resolves.toEqual([])
    })
  })

  describe("getPartecipantById", () => {
    it("should return the requested partecipant", async () => {
      vi.mocked(repository.getById).mockResolvedValue(partecipant)

      await expect(
        service.getPartecipantById("meeting-1", "user-1")
      ).resolves.toEqual(partecipant)

      expect(repository.getById).toHaveBeenCalledWith("meeting-1", "user-1")
    })

    it("should return null when partecipant does not exist", async () => {
      vi.mocked(repository.getById).mockResolvedValue(null)

      await expect(
        service.getPartecipantById("meeting-1", "user-1")
      ).resolves.toBeNull()
    })
  })

  describe("addPartecipant", () => {
    it("should add a partecipant", async () => {
      const data = {
        userId: "user-2",
        role: "PARTECIPANT",
        status: "INVITED",
      } as CreateMeetingPartecipantInput

      vi.mocked(repository.add).mockResolvedValue(partecipant)

      await expect(service.addPartecipant("meeting-1", data)).resolves.toEqual(
        partecipant
      )

      expect(repository.add).toHaveBeenCalledWith("meeting-1", data)
    })

    it("should return null when repository cannot add the partecipant", async () => {
      vi.mocked(repository.add).mockResolvedValue(null)

      await expect(
        service.addPartecipant("meeting-1", {
          userId: "user-2",
        } as CreateMeetingPartecipantInput)
      ).resolves.toBeNull()
    })
  })

  describe("removePartecipant", () => {
    it("should return true when partecipant is removed", async () => {
      vi.mocked(repository.remove).mockResolvedValue(true)

      await expect(
        service.removePartecipant("meeting-1", "user-1")
      ).resolves.toBe(true)

      expect(repository.remove).toHaveBeenCalledWith("meeting-1", "user-1")
    })

    it("should return false when partecipant does not exist", async () => {
      vi.mocked(repository.remove).mockResolvedValue(false)

      await expect(
        service.removePartecipant("meeting-1", "user-1")
      ).resolves.toBe(false)
    })
  })

  describe("updatePartecipantRole", () => {
    it("should update partecipant role", async () => {
      const role = "CO_HOST" as MeetingPartecipantRoleType

      vi.mocked(repository.updateRole).mockResolvedValue(partecipant)

      await expect(
        service.updatePartecipantRole("meeting-1", "user-1", role)
      ).resolves.toEqual(partecipant)

      expect(repository.updateRole).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        role
      )
    })

    it("should return null when partecipant does not exist", async () => {
      vi.mocked(repository.updateRole).mockResolvedValue(null)

      await expect(
        service.updatePartecipantRole(
          "meeting-1",
          "user-1",
          "HOST" as MeetingPartecipantRoleType
        )
      ).resolves.toBeNull()
    })
  })

  describe("updatePartecipantStatus", () => {
    it("should update partecipant status", async () => {
      const status = "LEFT" as MeetingPartecipantStatusType

      vi.mocked(repository.updateStatus).mockResolvedValue(partecipant)

      await expect(
        service.updatePartecipantStatus("meeting-1", "user-1", status)
      ).resolves.toEqual(partecipant)

      expect(repository.updateStatus).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        status
      )
    })

    it("should return null when partecipant does not exist", async () => {
      vi.mocked(repository.updateStatus).mockResolvedValue(null)

      await expect(
        service.updatePartecipantStatus(
          "meeting-1",
          "user-1",
          "LEFT" as MeetingPartecipantStatusType
        )
      ).resolves.toBeNull()
    })
  })
})
