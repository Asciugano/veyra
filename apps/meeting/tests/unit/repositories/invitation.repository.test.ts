import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  insert: vi.fn(),
  insertValues: vi.fn(),
  insertReturning: vi.fn(),

  findMany: vi.fn(),
  findFirst: vi.fn(),

  update: vi.fn(),
  updateSet: vi.fn(),
  updateWhere: vi.fn(),
  updateReturning: vi.fn(),

  delete: vi.fn(),
  deleteWhere: vi.fn(),
  deleteReturning: vi.fn(),
}))

vi.mock("@workspace/db-meetings", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@workspace/db-meetings")>()

  return {
    ...actual,
    db: {
      ...actual.db,
      insert: mocks.insert,
      query: {
        ...actual.db.query,
        meetingInvitation: {
          ...actual.db.query.meetingInvitation,
          findMany: mocks.findMany,
          findFirst: mocks.findFirst,
        },
      },
      update: mocks.update,
      delete: mocks.delete,
    },
  }
})

import { InvitationRepository } from "../../../src/repositories/invitation.repository.ts"

describe("InvitationRepository", () => {
  const meetingId = "meeting-123"
  const invitationId = "invitation-123"
  const userId = "user-123"
  const hostId = "host-123"

  const mockInvitation = {
    id: invitationId,
    meetingId,
    invitedUserId: userId,
    invitedEmail: null,
    invitedBy: hostId,
    tokenHash: null,
    status: "PENDING",
    expiresAt: new Date(Date.now() + 60_000),
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  beforeEach(() => {
    vi.clearAllMocks()

    mocks.insert.mockReturnValue({
      values: mocks.insertValues,
    })

    mocks.insertValues.mockReturnValue({
      returning: mocks.insertReturning,
    })

    mocks.update.mockReturnValue({
      set: mocks.updateSet,
    })

    mocks.updateSet.mockReturnValue({
      where: mocks.updateWhere,
    })

    mocks.updateWhere.mockReturnValue({
      returning: mocks.updateReturning,
    })

    mocks.delete.mockReturnValue({
      where: mocks.deleteWhere,
    })

    mocks.deleteWhere.mockReturnValue({
      returning: mocks.deleteReturning,
    })
  })

  describe("create", () => {
    it("should create an invitation for a user", async () => {
      mocks.insertReturning.mockResolvedValue([mockInvitation])

      const data = {
        userId,
        expiresAt: mockInvitation.expiresAt,
      }

      const result = await InvitationRepository.create(meetingId, hostId, data)

      expect(mocks.insert).toHaveBeenCalledOnce()
      expect(mocks.insertValues).toHaveBeenCalledOnce()

      expect(mocks.insertValues).toHaveBeenCalledWith(
        expect.objectContaining({
          meetingId,
          invitedBy: hostId,
          invitedUserId: userId,
        })
      )

      expect(result).toEqual(mockInvitation)
    })

    it("should create an invitation for an email", async () => {
      const email = "test@example.com"

      const emailInvitation = {
        ...mockInvitation,
        invitedUserId: null,
        invitedEmail: email,
        tokenHash: "a".repeat(64),
      }

      mocks.insertReturning.mockResolvedValue([emailInvitation])

      const result = await InvitationRepository.create(meetingId, hostId, {
        email,
        expiresAt: mockInvitation.expiresAt,
      })

      const insertedValues = mocks.insertValues.mock.calls[0]![0]

      expect(insertedValues).toMatchObject({
        meetingId,
        invitedBy: hostId,
        invitedEmail: email,
      })

      expect(insertedValues.tokenHash).toMatch(/^[a-f0-9]{64}$/)
      expect(result).toEqual(emailInvitation)
    })

    it("should return null when creation returns no rows", async () => {
      mocks.insertReturning.mockResolvedValue([])

      const result = await InvitationRepository.create(meetingId, hostId, {
        userId,
        expiresAt: mockInvitation.expiresAt,
      })

      expect(result).toBeNull()
    })
  })

  describe("getAllMeetingInvitation", () => {
    it("should return all invitations for a meeting", async () => {
      mocks.findMany.mockResolvedValue([mockInvitation])

      const result =
        await InvitationRepository.getAllMeetingInvitation(meetingId)

      expect(mocks.findMany).toHaveBeenCalledOnce()

      const where = mocks.findMany.mock.calls[0]![0].where
      const eq = vi.fn()

      where({ meetingId: "meetingId-field" }, { eq })

      expect(eq).toHaveBeenCalledWith("meetingId-field", meetingId)
      expect(result).toEqual([mockInvitation])
    })

    it("should return an empty array when no invitations exist", async () => {
      mocks.findMany.mockResolvedValue([])

      const result =
        await InvitationRepository.getAllMeetingInvitation(meetingId)

      expect(result).toEqual([])
    })
  })

  describe("getById", () => {
    it("should return an invitation by id", async () => {
      mocks.findFirst.mockResolvedValue(mockInvitation)

      const result = await InvitationRepository.getById(invitationId)

      expect(mocks.findFirst).toHaveBeenCalledOnce()

      const where = mocks.findFirst.mock.calls[0]![0].where
      const eq = vi.fn()

      where({ id: "id-field" }, { eq })

      expect(eq).toHaveBeenCalledWith("id-field", invitationId)
      expect(result).toEqual(mockInvitation)
    })

    it("should return null when the invitation does not exist", async () => {
      mocks.findFirst.mockResolvedValue(undefined)

      const result = await InvitationRepository.getById(invitationId)

      expect(result).toBeNull()
    })
  })

  describe("getByUser", () => {
    it("should return invitations for a user", async () => {
      mocks.findMany.mockResolvedValue([mockInvitation])

      const result = await InvitationRepository.getByUser(userId)

      expect(mocks.findMany).toHaveBeenCalledOnce()

      const where = mocks.findMany.mock.calls[0]![0].where
      const eq = vi.fn()

      where({ invitedUserId: "invitedUserId-field" }, { eq })

      expect(eq).toHaveBeenCalledWith("invitedUserId-field", userId)
      expect(result).toEqual([mockInvitation])
    })

    it("should return an empty array when the user has no invitations", async () => {
      mocks.findMany.mockResolvedValue([])

      const result = await InvitationRepository.getByUser(userId)

      expect(result).toEqual([])
    })
  })

  describe("update", () => {
    it("should update an invitation", async () => {
      const updatedInvitation = {
        ...mockInvitation,
        status: "DECLINED",
      }

      mocks.updateReturning.mockResolvedValue([updatedInvitation])

      const result = await InvitationRepository.update(invitationId, {
        status: "DECLINED",
      })

      expect(mocks.update).toHaveBeenCalledOnce()
      expect(mocks.updateSet).toHaveBeenCalledWith({
        status: "DECLINED",
      })
      expect(mocks.updateWhere).toHaveBeenCalledOnce()
      expect(result).toEqual(updatedInvitation)
    })

    it("should return null when the invitation does not exist", async () => {
      mocks.updateReturning.mockResolvedValue([])

      const result = await InvitationRepository.update(invitationId, {
        status: "DECLINED",
      })

      expect(result).toBeNull()
    })
  })

  describe("delete", () => {
    it("should return true when the invitation is deleted", async () => {
      mocks.deleteReturning.mockResolvedValue([{ id: invitationId }])

      const result = await InvitationRepository.delete(invitationId)

      expect(mocks.delete).toHaveBeenCalledOnce()
      expect(mocks.deleteWhere).toHaveBeenCalledOnce()
      expect(result).toBe(true)
    })

    it("should return false when the invitation does not exist", async () => {
      mocks.deleteReturning.mockResolvedValue([])

      const result = await InvitationRepository.delete(invitationId)

      expect(result).toBe(false)
    })
  })

  describe("accept", () => {
    it("should return true when the invitation is accepted", async () => {
      mocks.updateReturning.mockResolvedValue([
        { ...mockInvitation, status: "ACCEPTED" },
      ])

      const result = await InvitationRepository.accept(invitationId)

      expect(mocks.update).toHaveBeenCalledOnce()
      expect(mocks.updateSet).toHaveBeenCalledWith({
        status: "ACCEPTED",
      })
      expect(mocks.updateWhere).toHaveBeenCalledOnce()
      expect(result).toBe(true)
    })

    it("should return false when the invitation cannot be accepted", async () => {
      mocks.updateReturning.mockResolvedValue([])

      const result = await InvitationRepository.accept(invitationId)

      expect(result).toBe(false)
    })
  })

  describe("decline", () => {
    it("should return true when the invitation is declined", async () => {
      mocks.updateReturning.mockResolvedValue([
        { ...mockInvitation, status: "DECLINED" },
      ])

      const result = await InvitationRepository.decline(invitationId)

      expect(mocks.update).toHaveBeenCalledOnce()
      expect(mocks.updateSet).toHaveBeenCalledWith({
        status: "DECLINED",
      })
      expect(mocks.updateWhere).toHaveBeenCalledOnce()
      expect(result).toBe(true)
    })

    it("should return false when the invitation cannot be declined", async () => {
      mocks.updateReturning.mockResolvedValue([])

      const result = await InvitationRepository.decline(invitationId)

      expect(result).toBe(false)
    })
  })
})
