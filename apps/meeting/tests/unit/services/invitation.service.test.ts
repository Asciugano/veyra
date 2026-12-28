import { describe, it, expect, vi, beforeEach } from "vitest"
import { InvitationService } from "../../../src/services/invitation.service.ts"
import type { InvitationRepository } from "../../../src/interfaces/invitation.repository.interface.ts"
import type {
  CreateInvitationInput,
  UpdateInvitationInput,
} from "@workspace/types"
import type { MeetingInvitation } from "@workspace/db-meetings"

describe("InvitationService", () => {
  let repository: InvitationRepository
  let service: InvitationService

  const invitation = {
    id: "invitation-1",
    meetingId: "meeting-1",
    invitedBy: "user-1",
  } as MeetingInvitation

  beforeEach(() => {
    repository = {
      create: vi.fn(),
      getAllMeetingInvitation: vi.fn(),
      getById: vi.fn(),
      getByUser: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      accept: vi.fn(),
      decline: vi.fn(),
    }

    service = new InvitationService(repository)
  })

  describe("createInvitation", () => {
    it("should create an invitation", async () => {
      const data = {} as CreateInvitationInput

      vi.mocked(repository.create).mockResolvedValue(invitation)

      const result = await service.createInvitation("meeting-1", "user-1", data)

      expect(repository.create).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        data
      )
      expect(result).toEqual(invitation)
    })

    it("should return null when creation fails", async () => {
      vi.mocked(repository.create).mockResolvedValue(null)

      const result = await service.createInvitation(
        "meeting-1",
        "user-1",
        {} as CreateInvitationInput
      )

      expect(result).toBeNull()
    })
  })

  describe("getAllMeetingInvitation", () => {
    it("should return all meeting invitations", async () => {
      vi.mocked(repository.getAllMeetingInvitation).mockResolvedValue([
        invitation,
      ])

      const result = await service.getAllMeetingInvitation("meeting-1")

      expect(repository.getAllMeetingInvitation).toHaveBeenCalledWith(
        "meeting-1"
      )
      expect(result).toEqual([invitation])
    })

    it("should return an empty array when there are no invitations", async () => {
      vi.mocked(repository.getAllMeetingInvitation).mockResolvedValue([])

      const result = await service.getAllMeetingInvitation("meeting-1")

      expect(result).toEqual([])
    })
  })

  describe("getInvitationById", () => {
    it("should return an invitation by id", async () => {
      vi.mocked(repository.getById).mockResolvedValue(invitation)

      const result = await service.getInvitationById("invitation-1")

      expect(repository.getById).toHaveBeenCalledWith("invitation-1")
      expect(result).toEqual(invitation)
    })

    it("should return null when invitation does not exist", async () => {
      vi.mocked(repository.getById).mockResolvedValue(null)

      const result = await service.getInvitationById("invalid-id")

      expect(result).toBeNull()
    })
  })

  describe("getInvitationsByUser", () => {
    it("should return invitations belonging to a user", async () => {
      vi.mocked(repository.getByUser).mockResolvedValue([invitation])

      const result = await service.getInvitationsByUser("user-1")

      expect(repository.getByUser).toHaveBeenCalledWith("user-1")
      expect(result).toEqual([invitation])
    })

    it("should return an empty array when the user has no invitations", async () => {
      vi.mocked(repository.getByUser).mockResolvedValue([])

      const result = await service.getInvitationsByUser("user-1")

      expect(result).toEqual([])
    })
  })

  describe("updateInvitation", () => {
    it("should update an invitation", async () => {
      const data = {} as UpdateInvitationInput

      vi.mocked(repository.update).mockResolvedValue(invitation)

      const result = await service.updateInvitation("invitation-1", data)

      expect(repository.update).toHaveBeenCalledWith("invitation-1", data)
      expect(result).toEqual(invitation)
    })

    it("should return null when invitation does not exist", async () => {
      vi.mocked(repository.update).mockResolvedValue(null)

      const result = await service.updateInvitation(
        "invalid-id",
        {} as UpdateInvitationInput
      )

      expect(result).toBeNull()
    })
  })

  describe("deleteInvitation", () => {
    it("should return true when invitation is deleted", async () => {
      vi.mocked(repository.delete).mockResolvedValue(true)

      const result = await service.deleteInvitation("invitation-1")

      expect(repository.delete).toHaveBeenCalledWith("invitation-1")
      expect(result).toBe(true)
    })

    it("should return false when invitation does not exist", async () => {
      vi.mocked(repository.delete).mockResolvedValue(false)

      const result = await service.deleteInvitation("invalid-id")

      expect(result).toBe(false)
    })
  })

  describe("acceptInvitation", () => {
    it("should accept an invitation", async () => {
      vi.mocked(repository.accept).mockResolvedValue(true)

      const result = await service.acceptInvitation("invitation-1")

      expect(repository.accept).toHaveBeenCalledWith("invitation-1")
      expect(result).toBe(true)
    })

    it("should return false when invitation cannot be accepted", async () => {
      vi.mocked(repository.accept).mockResolvedValue(false)

      const result = await service.acceptInvitation("invitation-1")

      expect(result).toBe(false)
    })
  })

  describe("declineInvitation", () => {
    it("should decline an invitation", async () => {
      vi.mocked(repository.decline).mockResolvedValue(true)

      const result = await service.declineInvitation("invitation-1")

      expect(repository.decline).toHaveBeenCalledWith("invitation-1")
      expect(repository.accept).not.toHaveBeenCalled()
      expect(result).toBe(true)
    })

    it("should return false when invitation cannot be declined", async () => {
      vi.mocked(repository.decline).mockResolvedValue(false)

      const result = await service.declineInvitation("invitation-1")

      expect(result).toBe(false)
    })
  })
})
