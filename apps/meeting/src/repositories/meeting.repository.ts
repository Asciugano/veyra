import {
  db,
  meeting,
  meetingPartecipant,
  meetingSetting,
  type Meeting,
  type MeetingSetting,
} from "@workspace/db-meetings"
import { and, eq } from "drizzle-orm"
import type { MeetingRepository as Repository } from "../interfaces/meeting.repository.interface.ts"
import type { MeetingResponse, MeetingSettingResponse } from "@workspace/types"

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

  async findAllForUser(userId: string) {
    const result = await db.query.meeting.findMany({
      with: {
        setting: true,
      },
      where: (fileds, operators) =>
        operators.exists(
          db
            .select()
            .from(meetingPartecipant)
            .where(
              and(
                eq(meetingPartecipant.meetingId, fileds.id),
                eq(meetingPartecipant.userId, userId)
              )
            )
        ),
    })

    return result.map(({ setting, ...meetingData }) =>
      mapMeetingResponse(meetingData, setting)
    )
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
