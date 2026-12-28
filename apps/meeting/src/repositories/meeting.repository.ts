import {
  db,
  meeting,
  meetingPartecipant,
  meetingSetting,
  type Meeting,
  type MeetingSetting,
} from "@workspace/db-meetings"
import {
  getMeetingsQuerySchema,
  type GetMeetingsQuery,
  type MeetingResponse,
  type MeetingSettingResponse,
} from "@workspace/types"
import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gte,
  ilike,
  lte,
  or,
} from "drizzle-orm"
import type { MeetingRepository as Repository } from "../interfaces/meeting.repository.interface.ts"

function mapMeetingResponse(
  meetingData: Meeting,
  settingData: MeetingSetting | null
): MeetingResponse {
  let settings: MeetingSettingResponse | null = null

  if (settingData) {
    const { passwordProtection, ...rest } = settingData

    settings = {
      ...rest,
      passwordProtected: passwordProtection !== null,
    }
  }

  return {
    meeting: meetingData,
    settings,
  }
}

export const MeetingRepository: Repository = {
  async findAll() {
    return await db.query.meeting.findMany({
      with: {
        partecipants: true,
        setting: true,
        recording: true,
        invitations: true,
      },
    })
  },

  async findById(meetingId) {
    const result = await db.query.meeting.findFirst({
      with: {
        setting: true,
      },
      where(fields, operators) {
        return operators.eq(fields.id, meetingId)
      },
    })

    if (!result) return null

    const { setting, ...meetingData } = result
    return mapMeetingResponse(meetingData, setting)
  },

  async findAllForUser(
    userId: string,
    query: GetMeetingsQuery = getMeetingsQuerySchema.parse({})
  ) {
    const {
      page,
      limit,
      search,
      status,
      sortBy,
      sortOrder,
      startDate,
      endDate,
      scheduledAt,
    } = query

    const condictions = [
      exists(
        db
          .select()
          .from(meetingPartecipant)
          .where(
            and(
              eq(meetingPartecipant.meetingId, meeting.id),
              eq(meetingPartecipant.userId, userId)
            )
          )
      ),
    ]

    if (status) condictions.push(eq(meeting.status, status))

    if (search) {
      const searchCondiction = or(
        ilike(meeting.title, `%${search}%`),
        ilike(meeting.description, `%${search}%`)
      )

      if (searchCondiction) condictions.push(searchCondiction)
    }

    if (startDate) condictions.push(gte(meeting.scheduledAt, startDate))

    if (endDate) condictions.push(lte(meeting.scheduledAt, endDate))

    if (scheduledAt) condictions.push(eq(meeting.scheduledAt, scheduledAt))

    const sortColumn = {
      createdAt: meeting.createdAt,
      updatedAt: meeting.updatedAt,
      startTime: meeting.startedAt,
      scheduledAt: meeting.scheduledAt,
      endTime: meeting.endedAt,
    }[sortBy]

    const orderBy = sortOrder === "asc" ? asc(sortColumn) : desc(sortColumn)

    const offset = (page - 1) * limit

    const [result, totalResult] = await Promise.all([
      db.query.meeting.findMany({
        with: {
          setting: true,
        },
        where: and(...condictions),
        orderBy: [orderBy],
        limit,
        offset,
      }),

      db
        .select({
          total: count(),
        })
        .from(meeting)
        .where(and(...condictions)),
    ])

    const total = totalResult[0]?.total ?? 0
    const totalPages = Math.ceil(total / limit)

    return {
      data: result.map(({ setting, ...meetingData }) =>
        mapMeetingResponse(meetingData, setting)
      ),
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    }
  },

  async create(data) {
    const { setting: settingData, ...meetingData } = data

    return await db.transaction(async (tx) => {
      if (!meetingData.hostId || !meetingData.roomName)
        throw new Error("Invalid Data for creating a meeting")
      const [createdMeeting] = await tx
        .insert(meeting)
        .values({
          ...meetingData,
          hostId: meetingData.hostId!,
          roomName: meetingData.roomName!,
        })
        .returning()

      if (!createdMeeting) throw Error("Unable to create the meeting")

      const [createdSetting] = await tx
        .insert(meetingSetting)
        .values({
          ...settingData,
          meetingId: createdMeeting.id,
        })
        .returning()

      if (!createdSetting) throw new Error("Unable to create meeting settings")

      return {
        meeting: {
          ...createdMeeting,
        },
        settings: {
          ...createdSetting,
          passwordProtected: createdSetting.passwordProtection !== null,
        },
      }
    })
  },

  async update(meetingId, data) {
    const { setting: settingData, ...meetingData } = data

    return db.transaction(async (tx) => {
      const [updatedMeeting] = await tx
        .update(meeting)
        .set(meetingData)
        .where(eq(meeting.id, meetingId))
        .returning()

      if (!updatedMeeting) throw new Error("Unable to update meeting data")

      let updatedSetting

      if (settingData !== undefined) {
        ;[updatedSetting] = await tx
          .update(meetingSetting)
          .set(settingData)
          .where(eq(meetingSetting.meetingId, meetingId))
          .returning()
      }

      if (!updatedSetting) {
        updatedSetting = await tx.query.meetingSetting.findFirst({
          where: (fields, operators) =>
            operators.eq(fields.meetingId, meetingId),
        })
      }

      if (!updatedSetting)
        throw new Error("Unable to update meeting settings data")

      return {
        meeting: {
          ...updatedMeeting,
        },
        settings: {
          ...updatedSetting,
          passwordProtected: updatedSetting.passwordProtection !== null,
        },
      }
    })
  },

  async delete(meetingId) {
    const deleted = await db
      .delete(meeting)
      .where(eq(meeting.id, meetingId))
      .returning({ id: meeting.id })
    return deleted.length > 0
  },
}
