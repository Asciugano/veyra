import { beforeEach, describe, expect, it, vi } from "vitest"
import type { Meeting, MeetingSetting } from "@workspace/db-meetings"
import type { MeetingRepository as Repository } from "../../../src/interfaces/meeting.repository.interface.ts"

const mocks = vi.hoisted(() => {
  const tx = {
    insert: vi.fn(),
    update: vi.fn(),
    query: {
      meetingSetting: {
        findFirst: vi.fn(),
      },
    },
  }

  const insertChain = {
    values: vi.fn(),
    returning: vi.fn(),
  }

  const updateChain = {
    set: vi.fn(),
    where: vi.fn(),
    returning: vi.fn(),
  }

  const deleteChain = {
    where: vi.fn(),
    returning: vi.fn(),
  }

  const db = {
    query: {
      meeting: {
        findMany: vi.fn(),
        findFirst: vi.fn(),
      },
    },
    select: vi.fn(),
    insert: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    transaction: vi.fn(),
  }

  return {
    tx,
    db,
    insertChain,
    updateChain,
    deleteChain,
  }
})

vi.mock("@workspace/db-meetings", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@workspace/db-meetings")>()

  return {
    ...actual,
    db: mocks.db,
  }
})

import { MeetingRepository } from "../../../src/repositories/meeting.repository.ts"
import type {
  CreateMeetingInput,
  MeetingSettingResponse,
} from "@workspace/types"

const repository: Repository = MeetingRepository

const meetingFixture = {
  id: "meeting-1",
  hostId: "user-1",
  roomName: "room-1",
  title: "Test Meeting",
  description: "Meeting description",
  status: "SCHEDULED",
  scheduledAt: new Date("2026-12-25T10:00:00.000Z"),
  startedAt: null,
  endedAt: null,
  createdAt: new Date("2026-12-20T10:00:00.000Z"),
  updatedAt: new Date("2026-12-20T10:00:00.000Z"),
} as Meeting

const settingFixture = {
  id: "setting-1",
  meetingId: "meeting-1",
  waitingRoomEnabled: true,
  passwordProtection: null,
  allowScreenSharing: true,
  allowPartecipantAudio: true,
  allowPartecipantVideo: true,

  createdAt: new Date(),
  updatedAt: new Date(),
} as MeetingSetting

const settingFixtureResult = {
  id: "setting-1",
  meetingId: "meeting-1",
  waitingRoomEnabled: true,
  passwordProtected: false,
  allowScreenSharing: true,
  allowPartecipantAudio: true,
  allowPartecipantVideo: true,
  createdAt: settingFixture.createdAt,
  updatedAt: settingFixture.updatedAt,
} as MeetingSettingResponse

const settingWithPasswordFixture = {
  ...settingFixture,
  passwordProtection: "hashed-password",
}

const meetingWithRelationsFixture = {
  ...meetingFixture,
  partecipants: [],
  setting: settingFixture,
  recording: null,
  invitations: [],
}

const createData = {
  hostId: "user-1",
  roomName: "room-1",
  title: "Test Meeting",
  description: "Meeting description",
  setting: {
    waitingRoomEnabled: true,
    passwordProtection: null,
    allowScreenSharing: true,
    allowPartecipantAudio: true,
    allowPartecipantVideo: true,
  },
} as CreateMeetingInput
const updateData = {
  title: "Updated Meeting",
} as Parameters<Repository["update"]>[1]

function mockSelectQueries(total = 1, countResult?: { total: number }[]) {
  const participantQuery = {
    from: vi.fn(),
    where: vi.fn(),
  }

  participantQuery.from.mockReturnValue(participantQuery)
  participantQuery.where.mockReturnValue("participant-subquery")

  const countQuery = {
    from: vi.fn(),
    where: vi.fn(),
  }

  countQuery.from.mockReturnValue(countQuery)
  countQuery.where.mockResolvedValue(countResult ?? [{ total }])

  mocks.db.select
    .mockReturnValueOnce(participantQuery)
    .mockReturnValueOnce(countQuery)

  return { participantQuery, countQuery }
}

describe("MeetingRepository", () => {
  beforeEach(() => {
    vi.clearAllMocks()

    mocks.tx.insert.mockReturnValue(mocks.insertChain)
    mocks.insertChain.values.mockReturnValue(mocks.insertChain)

    mocks.tx.update.mockReturnValue(mocks.updateChain)
    mocks.updateChain.set.mockReturnValue(mocks.updateChain)
    mocks.updateChain.where.mockReturnValue(mocks.updateChain)

    mocks.db.update.mockReturnValue(mocks.updateChain)
    mocks.db.delete.mockReturnValue(mocks.deleteChain)
    mocks.deleteChain.where.mockReturnValue(mocks.deleteChain)

    mocks.db.transaction.mockImplementation(
      async (callback: (tx: typeof mocks.tx) => unknown) => callback(mocks.tx)
    )
  })

  // --------------------------------------------------
  // findAll
  // --------------------------------------------------

  describe("findAll", () => {
    it("should return all meetings with their relations", async () => {
      mocks.db.query.meeting.findMany.mockResolvedValue([
        meetingWithRelationsFixture,
      ])

      const result = await repository.findAll()

      expect(result).toEqual([meetingWithRelationsFixture])

      expect(mocks.db.query.meeting.findMany).toHaveBeenCalledWith({
        with: {
          partecipants: true,
          setting: true,
          recording: true,
          invitations: true,
        },
      })
    })

    it("should return an empty array when there are no meetings", async () => {
      mocks.db.query.meeting.findMany.mockResolvedValue([])

      const result = await repository.findAll()

      expect(result).toEqual([])
    })

    it("should propagate database errors", async () => {
      const error = new Error("Database error")

      mocks.db.query.meeting.findMany.mockRejectedValue(error)

      await expect(repository.findAll()).rejects.toThrow(error)
    })
  })

  // --------------------------------------------------
  // findById
  // --------------------------------------------------

  describe("findById", () => {
    it("should return a meeting with its settings", async () => {
      mocks.db.query.meeting.findFirst.mockResolvedValue({
        ...meetingFixture,
        setting: settingFixture,
      })

      const result = await repository.findById("meeting-1")

      expect(result).toEqual({
        meeting: meetingFixture,
        settings: settingFixtureResult,
      })

      expect(mocks.db.query.meeting.findFirst).toHaveBeenCalledOnce()
    })

    it("should return passwordProtected true when password protection exists", async () => {
      mocks.db.query.meeting.findFirst.mockResolvedValue({
        ...meetingFixture,
        setting: settingWithPasswordFixture,
      })

      const result = await repository.findById("meeting-1")

      expect(result?.settings?.passwordProtected).toBe(true)
      expect(result?.settings).not.toHaveProperty("passwordProtection")
    })

    it("should return null when the meeting does not exist", async () => {
      mocks.db.query.meeting.findFirst.mockResolvedValue(undefined)

      const result = await repository.findById("missing-meeting")

      expect(result).toBeNull()
    })

    it("should return null settings when the meeting has no settings", async () => {
      mocks.db.query.meeting.findFirst.mockResolvedValue({
        ...meetingFixture,
        setting: null,
      })

      const result = await repository.findById("meeting-1")

      expect(result).toEqual({
        meeting: meetingFixture,
        settings: null,
      })
    })

    it("should propagate database errors", async () => {
      mocks.db.query.meeting.findFirst.mockRejectedValue(
        new Error("Database error")
      )

      await expect(repository.findById("meeting-1")).rejects.toThrow(
        "Database error"
      )
    })

    it("should build the correct where condition", async () => {
      mocks.db.query.meeting.findFirst.mockResolvedValue(undefined)

      await repository.findById("meeting-1")

      const query = mocks.db.query.meeting.findFirst.mock.calls[0]?.[0]

      const eq = vi.fn().mockReturnValue("meeting-condition")

      const condition = query.where({ id: "meeting-1" }, { eq })

      expect(eq).toHaveBeenCalledWith("meeting-1", "meeting-1")
      expect(condition).toBe("meeting-condition")
    })
  })

  // --------------------------------------------------
  // findAllForUser
  // --------------------------------------------------

  describe("findAllForUser", () => {
    it("should return paginated meetings belonging to a participant", async () => {
      mockSelectQueries(1)

      mocks.db.query.meeting.findMany.mockResolvedValue([
        {
          ...meetingFixture,
          setting: settingFixture,
        },
      ])

      const result = await repository.findAllForUser("user-1")

      expect(result).toEqual({
        data: [
          {
            meeting: meetingFixture,
            settings: settingFixtureResult,
          },
        ],
        pagination: {
          page: 1,
          limit: 10,
          total: 1,
          totalPages: 1,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      })

      expect(mocks.db.query.meeting.findMany).toHaveBeenCalledOnce()
    })

    it("should return an empty paginated result when the user has no meetings", async () => {
      mockSelectQueries(0)

      mocks.db.query.meeting.findMany.mockResolvedValue([])

      const result = await repository.findAllForUser("user-1")

      expect(result).toEqual({
        data: [],
        pagination: {
          page: 1,
          limit: 10,
          total: 0,
          totalPages: 0,
          hasNextPage: false,
          hasPreviousPage: false,
        },
      })
    })

    it("should map password protection correctly", async () => {
      mockSelectQueries(1)

      mocks.db.query.meeting.findMany.mockResolvedValue([
        {
          ...meetingFixture,
          setting: settingWithPasswordFixture,
        },
      ])

      const result = await repository.findAllForUser("user-1")

      expect(result.data[0]?.settings?.passwordProtected).toBe(true)
      expect(result.data[0]?.settings).not.toHaveProperty("passwordProtection")
    })

    it("should return null settings when a meeting has no settings", async () => {
      mockSelectQueries(1)

      mocks.db.query.meeting.findMany.mockResolvedValue([
        {
          ...meetingFixture,
          setting: null,
        },
      ])

      const result = await repository.findAllForUser("user-1")

      expect(result.data[0]?.settings).toBeNull()
    })

    it("should apply pagination and sorting parameters", async () => {
      mockSelectQueries(12)

      mocks.db.query.meeting.findMany.mockResolvedValue([])

      const query = {
        page: 2,
        limit: 5,
        sortBy: "createdAt",
        sortOrder: "asc",
      } as const

      const result = await repository.findAllForUser("user-1", query)

      expect(mocks.db.query.meeting.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          limit: 5,
          offset: 5,
        })
      )

      expect(result.pagination).toEqual({
        page: 2,
        limit: 5,
        total: 12,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: true,
      })
    })

    it("should propagate database errors", async () => {
      mockSelectQueries(1)

      mocks.db.query.meeting.findMany.mockRejectedValue(
        new Error("Database error")
      )

      await expect(repository.findAllForUser("user-1")).rejects.toThrow(
        "Database error"
      )
    })

    it("should build the participant filtering subquery", async () => {
      const { participantQuery } = mockSelectQueries(0)

      mocks.db.query.meeting.findMany.mockResolvedValue([])

      await repository.findAllForUser("user-1")

      expect(mocks.db.select).toHaveBeenCalledTimes(2)

      expect(participantQuery.from).toHaveBeenCalledOnce()
      expect(participantQuery.where).toHaveBeenCalledOnce()

      expect(mocks.db.query.meeting.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.anything(),
        })
      )
    })

    it("should apply all filters and descending sorting", async () => {
      mockSelectQueries(20)

      mocks.db.query.meeting.findMany.mockResolvedValue([])

      const query = {
        page: 1,
        limit: 5,
        search: "Test",
        status: "SCHEDULED",
        sortBy: "updatedAt",
        sortOrder: "desc",
        startDate: new Date("2026-12-01T00:00:00.000Z"),
        endDate: new Date("2026-12-31T23:59:59.999Z"),
        scheduledAt: new Date("2026-12-25T10:00:00.000Z"),
      } as const

      const result = await repository.findAllForUser("user-1", query)

      expect(result.pagination).toEqual({
        page: 1,
        limit: 5,
        total: 20,
        totalPages: 4,
        hasNextPage: true,
        hasPreviousPage: false,
      })

      expect(mocks.db.query.meeting.findMany).toHaveBeenCalledOnce()
    })

    it("should default total to zero when count query returns no results", async () => {
      mockSelectQueries(0, [])

      mocks.db.query.meeting.findMany.mockResolvedValue([])

      const result = await repository.findAllForUser("user-1")

      expect(result.pagination).toEqual({
        page: 1,
        limit: 10,
        total: 0,
        totalPages: 0,
        hasNextPage: false,
        hasPreviousPage: false,
      })
    })
  })

  // --------------------------------------------------
  // create
  // --------------------------------------------------

  describe("create", () => {
    it("should create a meeting and its settings", async () => {
      mocks.insertChain.returning
        .mockResolvedValueOnce([meetingFixture])
        .mockResolvedValueOnce([settingFixture])

      const result = await repository.create(createData)

      expect(result).toEqual({
        meeting: meetingFixture,
        settings: {
          ...settingFixture,
          passwordProtected: false,
        },
      })

      expect(mocks.db.transaction).toHaveBeenCalledOnce()
      expect(mocks.tx.insert).toHaveBeenCalledTimes(2)
      expect(mocks.insertChain.returning).toHaveBeenCalledTimes(2)
    })

    it("should create settings with password protection", async () => {
      mocks.insertChain.returning
        .mockResolvedValueOnce([meetingFixture])
        .mockResolvedValueOnce([settingWithPasswordFixture])

      const result = await repository.create(createData)

      expect(result?.settings!.passwordProtected).toBe(true)
    })

    it("should throw when hostId is missing", async () => {
      const invalidData = {
        ...createData,
        hostId: "",
      } as typeof createData

      await expect(repository.create(invalidData)).rejects.toThrow(
        "Invalid Data for creating a meeting"
      )

      expect(mocks.tx.insert).not.toHaveBeenCalled()
    })

    it("should throw when roomName is missing", async () => {
      const invalidData = {
        ...createData,
        roomName: "",
      } as typeof createData

      await expect(repository.create(invalidData)).rejects.toThrow(
        "Invalid Data for creating a meeting"
      )

      expect(mocks.tx.insert).not.toHaveBeenCalled()
    })

    it("should throw when meeting creation returns no result", async () => {
      mocks.insertChain.returning.mockResolvedValueOnce([])

      await expect(repository.create(createData)).rejects.toThrow(
        "Unable to create the meeting"
      )

      expect(mocks.insertChain.returning).toHaveBeenCalledOnce()
    })

    it("should throw when settings creation returns no result", async () => {
      mocks.insertChain.returning
        .mockResolvedValueOnce([meetingFixture])
        .mockResolvedValueOnce([])

      await expect(repository.create(createData)).rejects.toThrow(
        "Unable to create meeting settings"
      )

      expect(mocks.insertChain.returning).toHaveBeenCalledTimes(2)
    })

    it("should propagate database errors", async () => {
      mocks.db.transaction.mockRejectedValue(new Error("Transaction failed"))

      await expect(repository.create(createData)).rejects.toThrow(
        "Transaction failed"
      )
    })
  })

  // --------------------------------------------------
  // update
  // --------------------------------------------------

  describe("update", () => {
    it("should update a meeting and its settings", async () => {
      mocks.updateChain.returning
        .mockResolvedValueOnce([meetingFixture])
        .mockResolvedValueOnce([settingFixture])

      const data = {
        ...updateData,
        setting: {
          waitingRoomEnabled: false,
        },
      } as Parameters<Repository["update"]>[1]

      const result = await repository.update("meeting-1", data)

      expect(result).toEqual({
        meeting: meetingFixture,
        settings: {
          ...settingFixture,
          passwordProtected: false,
        },
      })

      expect(mocks.tx.update).toHaveBeenCalledTimes(2)
      expect(mocks.updateChain.returning).toHaveBeenCalledTimes(2)
    })

    it("should update meeting without updating settings", async () => {
      mocks.updateChain.returning.mockResolvedValueOnce([meetingFixture])

      mocks.tx.query.meetingSetting.findFirst.mockResolvedValue(settingFixture)

      const result = await repository.update("meeting-1", updateData)

      expect(result?.meeting).toEqual(meetingFixture)
      expect(result?.settings!.passwordProtected).toBe(false)

      expect(mocks.tx.update).toHaveBeenCalledOnce()
      expect(mocks.tx.query.meetingSetting.findFirst).toHaveBeenCalledOnce()
    })

    it("should return existing settings when settings update returns no result", async () => {
      mocks.updateChain.returning
        .mockResolvedValueOnce([meetingFixture])
        .mockResolvedValueOnce([])

      mocks.tx.query.meetingSetting.findFirst.mockResolvedValue(settingFixture)

      const data = {
        ...updateData,
        setting: {
          waitingRoomEnabled: false,
        },
      } as Parameters<Repository["update"]>[1]

      const result = await repository.update("meeting-1", data)

      expect(result?.settings!.passwordProtected).toBe(false)
      expect(mocks.tx.query.meetingSetting.findFirst).toHaveBeenCalledOnce()
    })

    it("should throw when the meeting does not exist", async () => {
      mocks.updateChain.returning.mockResolvedValueOnce([])

      await expect(
        repository.update("missing-meeting", updateData)
      ).rejects.toThrow("Unable to update meeting data")

      expect(mocks.tx.update).toHaveBeenCalledOnce()
      expect(mocks.tx.query.meetingSetting.findFirst).not.toHaveBeenCalled()
    })

    it("should throw when settings do not exist", async () => {
      mocks.updateChain.returning.mockResolvedValueOnce([meetingFixture])

      mocks.tx.query.meetingSetting.findFirst.mockResolvedValue(undefined)

      await expect(repository.update("meeting-1", updateData)).rejects.toThrow(
        "Unable to update meeting settings data"
      )
    })

    it("should throw when updated settings and fallback settings are missing", async () => {
      mocks.updateChain.returning
        .mockResolvedValueOnce([meetingFixture])
        .mockResolvedValueOnce([])

      mocks.tx.query.meetingSetting.findFirst.mockResolvedValue(undefined)

      const data = {
        ...updateData,
        setting: {
          waitingRoomEnabled: false,
        },
      } as Parameters<Repository["update"]>[1]

      await expect(repository.update("meeting-1", data)).rejects.toThrow(
        "Unable to update meeting settings data"
      )
    })

    it("should propagate transaction errors", async () => {
      mocks.db.transaction.mockRejectedValue(new Error("Transaction failed"))

      await expect(repository.update("meeting-1", updateData)).rejects.toThrow(
        "Transaction failed"
      )
    })

    it("should build the correct where condition when fetching existing settings", async () => {
      mocks.updateChain.returning.mockResolvedValueOnce([meetingFixture])

      mocks.tx.query.meetingSetting.findFirst.mockResolvedValue(settingFixture)

      await repository.update("meeting-1", updateData)

      const query = mocks.tx.query.meetingSetting.findFirst.mock.calls[0]?.[0]

      const eq = vi.fn().mockReturnValue("setting-condition")

      const condition = query.where({ meetingId: "meeting-1" }, { eq })

      expect(eq).toHaveBeenCalledWith("meeting-1", "meeting-1")
      expect(condition).toBe("setting-condition")
    })
  })

  // --------------------------------------------------
  // delete
  // --------------------------------------------------

  describe("delete", () => {
    it("should return true when a meeting is deleted", async () => {
      mocks.deleteChain.returning.mockResolvedValue([{ id: "meeting-1" }])

      const result = await repository.delete("meeting-1")

      expect(result).toBe(true)
      expect(mocks.db.delete).toHaveBeenCalledOnce()
      expect(mocks.deleteChain.returning).toHaveBeenCalledOnce()
    })

    it("should return false when the meeting does not exist", async () => {
      mocks.deleteChain.returning.mockResolvedValue([])

      const result = await repository.delete("missing-meeting")

      expect(result).toBe(false)
    })

    it("should propagate database errors", async () => {
      mocks.deleteChain.returning.mockRejectedValue(new Error("Database error"))

      await expect(repository.delete("meeting-1")).rejects.toThrow(
        "Database error"
      )
    })
  })
})
