import { beforeEach, describe, expect, it, vi } from "vitest"
import type { NextFunction, Request, Response } from "express"

const { mockGetById } = vi.hoisted(() => ({
  mockGetById: vi.fn(),
}))

vi.mock("../../../src/repositories/partecipants.repository.ts", () => ({
  PartecipantsRepository: {
    getById: mockGetById,
  },
}))

import {
  requirePartecipant,
  requirePartecipantRole,
} from "../../../src/middlewares/auth.middleware.ts"

function createResponse() {
  const response = {
    status: vi.fn(),
    json: vi.fn(),
  }

  response.status.mockReturnValue(response)
  response.json.mockReturnValue(response)

  return response as unknown as Response & typeof response
}

function createRequest() {
  return {
    params: {
      meetingId: "meeting-1",
    },
    auth: {
      userId: "user-1",
      userRole: "USER",
      authToken: "valid-token",
    },
  } as Request<{ meetingId: string }>
}

describe("Partecipants middleware", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe("requirePartecipant", () => {
    it("should call next when user is a partecipant", async () => {
      mockGetById.mockResolvedValue({
        id: "partecipant-1",
        meetingId: "meeting-1",
        userId: "user-1",
        role: "HOST",
        status: "JOINED",
      })

      const req = createRequest()
      const res = createResponse()
      const next = vi.fn() as unknown as NextFunction

      await requirePartecipant(req, res, next)

      expect(mockGetById).toHaveBeenCalledWith("meeting-1", "user-1")

      expect(req.partecipant).toEqual({
        partecipantId: "partecipant-1",
        partecipantRole: "HOST",
      })

      expect(next).toHaveBeenCalledOnce()
      expect(res.status).not.toHaveBeenCalled()
    })

    it("should return 403 when user is not a partecipant", async () => {
      mockGetById.mockResolvedValue(null)

      const req = createRequest()
      const res = createResponse()
      const next = vi.fn() as unknown as NextFunction

      await requirePartecipant(req, res, next)

      expect(res.status).toHaveBeenCalledWith(403)
      expect(res.json).toHaveBeenCalledWith({
        message: "You are not a participant of this meeting",
      })

      expect(next).not.toHaveBeenCalled()
    })
  })

  describe("requirePartecipantRole", () => {
    it.each(["HOST", "CO_HOST"] as const)("should allow role %s", (role) => {
      const req = createRequest()

      req.partecipant = {
        partecipantId: "partecipant-1",
        partecipantRole: role,
      }

      const res = createResponse()
      const next = vi.fn() as unknown as NextFunction

      requirePartecipantRole("HOST", "CO_HOST")(req, res, next)

      expect(next).toHaveBeenCalledOnce()
      expect(res.status).not.toHaveBeenCalled()
    })

    it("should return 403 when partecipation is missing", () => {
      const req = createRequest()
      const res = createResponse()
      const next = vi.fn() as unknown as NextFunction

      requirePartecipantRole("HOST")(req, res, next)

      expect(res.status).toHaveBeenCalledWith(403)
      expect(res.json).toHaveBeenCalledWith({
        message: "Meeting partecipation required",
      })

      expect(next).not.toHaveBeenCalled()
    })

    it("should return 403 when role is not allowed", () => {
      const req = createRequest()

      req.partecipant = {
        partecipantId: "partecipant-1",
        partecipantRole: "PARTECIPANT",
      }

      const res = createResponse()
      const next = vi.fn() as unknown as NextFunction

      requirePartecipantRole("HOST", "CO_HOST")(req, res, next)

      expect(res.status).toHaveBeenCalledWith(403)
      expect(res.json).toHaveBeenCalledWith({
        message: "Insufficent meeting permission",
      })

      expect(next).not.toHaveBeenCalled()
    })
  })
})
