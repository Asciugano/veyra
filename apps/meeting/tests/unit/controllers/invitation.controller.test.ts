import { describe, it, expect, vi, beforeEach } from "vitest"
import type { Request, Response } from "express"

const mocks = vi.hoisted(() => ({
  createInvitation: vi.fn(),
  getAllMeetingInvitation: vi.fn(),
  getInvitationById: vi.fn(),
  getInvitationsByUser: vi.fn(),
  updateInvitation: vi.fn(),
  deleteInvitation: vi.fn(),
  acceptInvitation: vi.fn(),
  declineInvitation: vi.fn(),
}))

vi.mock("../../../src/services/invitation.service.ts", () => ({
  InvitationService: class {
    createInvitation = mocks.createInvitation
    getAllMeetingInvitation = mocks.getAllMeetingInvitation
    getInvitationById = mocks.getInvitationById
    getInvitationsByUser = mocks.getInvitationsByUser
    updateInvitation = mocks.updateInvitation
    deleteInvitation = mocks.deleteInvitation
    acceptInvitation = mocks.acceptInvitation
    declineInvitation = mocks.declineInvitation
  },
}))

import {
  getAllInvitation,
  getInvitationById,
  createInvitation,
  updateInvitation,
  deleteInvitation,
  getUserInvitations,
  acceptInvitation,
  declineInvitation,
} from "../../../src/controllers/invitation.controller.ts"

describe("InvitationController", () => {
  let req: Request
  let res: Response
  let response: {
    statusCode: number
    body: unknown
  }

  const invitation = {
    id: "invitation-1",
    meetingId: "meeting-1",
    invitedBy: "user-1",
  }

  beforeEach(() => {
    vi.clearAllMocks()

    response = {
      statusCode: 200,
      body: undefined,
    }

    req = {
      params: {},
      body: {},
      auth: {
        userId: "user-1",
      },
    } as unknown as Request

    res = {
      status: vi.fn().mockImplementation((code: number) => {
        response.statusCode = code
        return res
      }),
      json: vi.fn().mockImplementation((body: unknown) => {
        response.body = body
        return res
      }),
      send: vi.fn().mockImplementation(() => res),
    } as unknown as Response
  })

  describe("getAllInvitation", () => {
    it("should return all meeting invitations", async () => {
      req.params = { meetingId: "meeting-1" }

      mocks.getAllMeetingInvitation.mockResolvedValue([invitation])

      await getAllInvitation(req as Request<{ meetingId: string }>, res)

      expect(mocks.getAllMeetingInvitation).toHaveBeenCalledWith("meeting-1")

      expect(res.json).toHaveBeenCalledWith([invitation])
    })

    it("should return an empty array", async () => {
      req.params = { meetingId: "meeting-1" }

      mocks.getAllMeetingInvitation.mockResolvedValue([])

      await getAllInvitation(req as Request<{ meetingId: string }>, res)

      expect(response.body).toEqual([])
    })
  })

  describe("getInvitationById", () => {
    it("should return an invitation", async () => {
      req.params = { id: "invitation-1" }

      mocks.getInvitationById.mockResolvedValue(invitation)

      await getInvitationById(req as Request<{ id: string }>, res)

      expect(mocks.getInvitationById).toHaveBeenCalledWith("invitation-1")

      expect(res.json).toHaveBeenCalledWith(invitation)
    })

    it("should return 404 when invitation does not exist", async () => {
      req.params = { id: "invalid-id" }

      mocks.getInvitationById.mockResolvedValue(null)

      await getInvitationById(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
      expect(response.body).toEqual({
        message: "Unable to find the requested Invitation",
      })
    })
  })

  describe("createInvitation", () => {
    it("should create an invitation using an email", async () => {
      req.params = { meetingId: "meeting-1" }
      req.body = {
        email: "test@example.com",
        expiresAt: "2099-01-01T00:00:00.000Z",
      }

      mocks.createInvitation.mockResolvedValue(invitation)

      await createInvitation(req as Request<{ meetingId: string }>, res)

      expect(mocks.createInvitation).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        expect.objectContaining({
          email: "test@example.com",
          expiresAt: expect.any(Date),
        })
      )

      expect(res.status).toHaveBeenCalledWith(201)
      expect(res.json).toHaveBeenCalledWith(invitation)
    })

    it("should create an invitation using a userId", async () => {
      req.params = { meetingId: "meeting-1" }
      req.body = {
        userId: "user-2",
        expiresAt: "2099-01-01T00:00:00.000Z",
      }

      mocks.createInvitation.mockResolvedValue(invitation)

      await createInvitation(req as Request<{ meetingId: string }>, res)

      expect(mocks.createInvitation).toHaveBeenCalledWith(
        "meeting-1",
        "user-1",
        expect.objectContaining({
          userId: "user-2",
        })
      )

      expect(res.status).toHaveBeenCalledWith(201)
    })

    it("should return 400 when data is invalid", async () => {
      req.params = { meetingId: "meeting-1" }
      req.body = {}

      await createInvitation(req as Request<{ meetingId: string }>, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.createInvitation).not.toHaveBeenCalled()
    })

    it("should return 400 when both email and userId are provided", async () => {
      req.params = { meetingId: "meeting-1" }
      req.body = {
        email: "test@example.com",
        userId: "user-2",
        expiresAt: "2099-01-01T00:00:00.000Z",
      }

      await createInvitation(req as Request<{ meetingId: string }>, res)

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.createInvitation).not.toHaveBeenCalled()
    })

    it("should return 404 when creation fails", async () => {
      req.params = { meetingId: "meeting-1" }
      req.body = {
        email: "test@example.com",
        expiresAt: "2099-01-01T00:00:00.000Z",
      }

      mocks.createInvitation.mockResolvedValue(null)

      await createInvitation(req as Request<{ meetingId: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })

  describe("updateInvitation", () => {
    it("should update an invitation", async () => {
      req.params = {
        meetingId: "meeting-1",
        id: "invitation-1",
      }

      req.body = {
        status: "ACCEPTED",
      }

      mocks.updateInvitation.mockResolvedValue(invitation)

      await updateInvitation(
        req as Request<{ meetingId: string; id: string }>,
        res
      )

      expect(mocks.updateInvitation).toHaveBeenCalledWith("invitation-1", {
        status: "ACCEPTED",
      })

      expect(res.json).toHaveBeenCalledWith(invitation)
    })

    it("should return 400 when data is invalid", async () => {
      req.params = {
        meetingId: "meeting-1",
        id: "invitation-1",
      }

      req.body = {}

      await updateInvitation(
        req as Request<{ meetingId: string; id: string }>,
        res
      )

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.updateInvitation).not.toHaveBeenCalled()
    })

    it("should return 400 when expiration date is in the past", async () => {
      req.params = {
        meetingId: "meeting-1",
        id: "invitation-1",
      }

      req.body = {
        expiresAt: "2020-01-01T00:00:00.000Z",
      }

      await updateInvitation(
        req as Request<{ meetingId: string; id: string }>,
        res
      )

      expect(res.status).toHaveBeenCalledWith(400)
      expect(mocks.updateInvitation).not.toHaveBeenCalled()
    })

    it("should return 404 when invitation does not exist", async () => {
      req.params = {
        meetingId: "meeting-1",
        id: "invalid-id",
      }

      req.body = {
        status: "DECLINED",
      }

      mocks.updateInvitation.mockResolvedValue(null)

      await updateInvitation(
        req as Request<{ meetingId: string; id: string }>,
        res
      )

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })

  describe("deleteInvitation", () => {
    it("should delete an invitation", async () => {
      req.params = {
        meetingId: "meeting-1",
        id: "invitation-1",
      }

      mocks.deleteInvitation.mockResolvedValue(true)

      await deleteInvitation(
        req as Request<{ meetingId: string; id: string }>,
        res
      )

      expect(mocks.deleteInvitation).toHaveBeenCalledWith("invitation-1")

      expect(res.status).toHaveBeenCalledWith(204)
      expect(res.send).toHaveBeenCalled()
    })

    it("should return 404 when invitation does not exist", async () => {
      req.params = {
        meetingId: "meeting-1",
        id: "invalid-id",
      }

      mocks.deleteInvitation.mockResolvedValue(false)

      await deleteInvitation(
        req as Request<{ meetingId: string; id: string }>,
        res
      )

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })

  describe("getUserInvitations", () => {
    it("should return user invitations", async () => {
      mocks.getInvitationsByUser.mockResolvedValue([invitation])

      await getUserInvitations(req, res)

      expect(mocks.getInvitationsByUser).toHaveBeenCalledWith("user-1")

      expect(res.json).toHaveBeenCalledWith([invitation])
    })

    it("should return an empty array", async () => {
      mocks.getInvitationsByUser.mockResolvedValue([])

      await getUserInvitations(req, res)

      expect(response.body).toEqual([])
    })
  })

  describe("acceptInvitation", () => {
    it("should accept an invitation", async () => {
      req.params = { id: "invitation-1" }

      mocks.acceptInvitation.mockResolvedValue(true)

      await acceptInvitation(req as Request<{ id: string }>, res)

      expect(mocks.acceptInvitation).toHaveBeenCalledWith("invitation-1")

      expect(res.json).toHaveBeenCalledWith({
        status: "OK",
      })
    })

    it("should return 404 when invitation cannot be accepted", async () => {
      req.params = { id: "invitation-1" }

      mocks.acceptInvitation.mockResolvedValue(false)

      await acceptInvitation(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })

  describe("declineInvitation", () => {
    it("should decline an invitation", async () => {
      req.params = { id: "invitation-1" }

      mocks.declineInvitation.mockResolvedValue(true)

      await declineInvitation(req as Request<{ id: string }>, res)

      expect(mocks.declineInvitation).toHaveBeenCalledWith("invitation-1")

      expect(res.json).toHaveBeenCalledWith({
        status: "OK",
      })
    })

    it("should return 404 when invitation cannot be declined", async () => {
      req.params = { id: "invitation-1" }

      mocks.declineInvitation.mockResolvedValue(false)

      await declineInvitation(req as Request<{ id: string }>, res)

      expect(res.status).toHaveBeenCalledWith(404)
    })
  })
})
