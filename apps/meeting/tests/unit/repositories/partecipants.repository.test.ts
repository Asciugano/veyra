import { beforeEach, describe, expect, it, vi } from "vitest"

const mocks = vi.hoisted(() => ({
  findMany: vi.fn(),
  findFirst: vi.fn(),
  insert: vi.fn(),
  values: vi.fn(),
  delete: vi.fn(),
  update: vi.fn(),
  set: vi.fn(),
  where: vi.fn(),
  returning: vi.fn(),
  and: vi.fn(),
  eq: vi.fn(),
}))

vi.mock("@workspace/db-meetings", () => ({
  db: {
    query: {
      meetingPartecipant: {
        findMany: mocks.findMany,
        findFirst: mocks.findFirst,
      },
    },
    insert: mocks.insert,
    delete: mocks.delete,
    update: mocks.update,
  },
  meetingPartecipant: {
    id: "id",
    meetingId: "meetingId",
    userId: "userId",
  },
}))

vi.mock("drizzle-orm", () => ({
  and: mocks.and,
  eq: mocks.eq,
}))

import { PartecipantsRepository } from "../../../src/repositories/partecipants.repository.ts"
import type { CreateMeetingPartecipantInput } from "@workspace/types"

const partecipant = {
  id: "partecipant-1",
  meetingId: "meeting-1",
  userId: "user-1",
  role: "HOST",
  status: "JOINED",
}

const executeWhere = (config: {
  where: (
    fields: Record<string, string>,
    operators: {
      eq: typeof mocks.eq
      and: typeof mocks.and
    }
  ) => unknown
}) => {
  config.where(
    {
      id: "id",
      meetingId: "meetingId",
      userId: "userId",
    },
    {
      eq: mocks.eq,
      and: mocks.and,
    }
  )
}

describe("PartecipantsRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mocks.insert.mockReturnValue({
      values: mocks.values,
    })

    mocks.values.mockReturnValue({
      returning: mocks.returning,
    })

    mocks.delete.mockReturnValue({
      where: mocks.where,
    })

    mocks.update.mockReturnValue({
      set: mocks.set,
    })

    mocks.set.mockReturnValue({
      where: mocks.where,
    })

    mocks.where.mockReturnValue({
      returning: mocks.returning,
    })
  })

  describe("getAll", () => {
    it("should return all partecipants for a meeting", async () => {
      mocks.findMany.mockImplementation(async (config) => {
        executeWhere(config)
        return [partecipant]
      })

      await expect(PartecipantsRepository.getAll("meeting-1")).resolves.toEqual(
        [partecipant]
      )

      expect(mocks.findMany).toHaveBeenCalledOnce()
      expect(mocks.eq).toHaveBeenCalledWith("meetingId", "meeting-1")
    })

    it("should return an empty array when no partecipants exist", async () => {
      mocks.findMany.mockResolvedValue([])

      await expect(PartecipantsRepository.getAll("meeting-1")).resolves.toEqual(
        []
      )
    })
  })

  describe("getById", () => {
    it("should return the requested partecipant", async () => {
      mocks.findFirst.mockImplementation(async (config) => {
        executeWhere(config)
        return partecipant
      })

      await expect(
        PartecipantsRepository.getById("meeting-1", "user-1")
      ).resolves.toEqual(partecipant)

      expect(mocks.findFirst).toHaveBeenCalledOnce()
      expect(mocks.eq).toHaveBeenCalledWith("meetingId", "meeting-1")
      expect(mocks.eq).toHaveBeenCalledWith("userId", "user-1")
      expect(mocks.and).toHaveBeenCalledOnce()
    })

    it("should return null when partecipant does not exist", async () => {
      mocks.findFirst.mockResolvedValue(undefined)

      await expect(
        PartecipantsRepository.getById("meeting-1", "user-1")
      ).resolves.toBeNull()
    })
  })

  describe("add", () => {
    it("should insert a partecipant", async () => {
      mocks.returning.mockResolvedValue([partecipant])

      const data = {
        userId: "user-1",
        role: "PARTECIPANT",
        status: "INVITED",
      } as CreateMeetingPartecipantInput

      await expect(
        PartecipantsRepository.add("meeting-1", data)
      ).resolves.toEqual(partecipant)

      expect(mocks.insert).toHaveBeenCalledOnce()
      expect(mocks.values).toHaveBeenCalledWith({
        ...data,
        meetingId: "meeting-1",
      })
      expect(mocks.returning).toHaveBeenCalledOnce()
    })

    it("should return null when insert returns no rows", async () => {
      mocks.returning.mockResolvedValue([])

      await expect(
        PartecipantsRepository.add("meeting-1", {
          userId: "user-1",
        } as never)
      ).resolves.toBeNull()
    })
  })

  describe("remove", () => {
    it("should return true when partecipant is removed", async () => {
      mocks.returning.mockResolvedValue([{ id: "partecipant-1" }])

      await expect(
        PartecipantsRepository.remove("meeting-1", "user-1")
      ).resolves.toBe(true)

      expect(mocks.delete).toHaveBeenCalledOnce()
      expect(mocks.where).toHaveBeenCalledOnce()
    })

    it("should return false when no partecipant is removed", async () => {
      mocks.returning.mockResolvedValue([])

      await expect(
        PartecipantsRepository.remove("meeting-1", "user-1")
      ).resolves.toBe(false)
    })
  })

  describe("updateRole", () => {
    it("should update partecipant role", async () => {
      mocks.returning.mockResolvedValue([partecipant])

      await expect(
        PartecipantsRepository.updateRole(
          "meeting-1",
          "user-1",
          "CO_HOST" as never
        )
      ).resolves.toEqual(partecipant)

      expect(mocks.set).toHaveBeenCalledWith({
        role: "CO_HOST",
      })
      expect(mocks.where).toHaveBeenCalledOnce()
    })

    it("should return null when partecipant does not exist", async () => {
      mocks.returning.mockResolvedValue([])

      await expect(
        PartecipantsRepository.updateRole(
          "meeting-1",
          "user-1",
          "CO_HOST" as never
        )
      ).resolves.toBeNull()
    })
  })

  describe("updateStatus", () => {
    it("should update partecipant status", async () => {
      mocks.returning.mockResolvedValue([partecipant])

      await expect(
        PartecipantsRepository.updateStatus(
          "meeting-1",
          "user-1",
          "LEFT" as never
        )
      ).resolves.toEqual(partecipant)

      expect(mocks.set).toHaveBeenCalledWith({
        status: "LEFT",
      })
      expect(mocks.where).toHaveBeenCalledOnce()
    })

    it("should return null when partecipant does not exist", async () => {
      mocks.returning.mockResolvedValue([])

      await expect(
        PartecipantsRepository.updateStatus(
          "meeting-1",
          "user-1",
          "LEFT" as never
        )
      ).resolves.toBeNull()
    })
  })
})
