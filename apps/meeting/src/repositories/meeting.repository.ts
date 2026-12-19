import { db, meeting, meetingPartecipant } from "@workspace/db-meetings"
import type { MeetingRepository as Repository } from "../interfaces/meeting.repository.interface.ts"
import { and, eq } from "drizzle-orm"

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
    return (
      (await db.query.meeting.findFirst({
        where(fields, operators) {
          return operators.eq(fields.id, meetingId)
        },
      })) ?? null
    )
  },

  async findAllForUser(userId: string) {
    return await db.query.meeting.findMany({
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
  },

  async create(data) {
    const [newMeeting] = await db.insert(meeting).values(data).returning()

    return newMeeting ?? null
  },

  async update(meetingId, data) {
    const [updated] = await db
      .update(meeting)
      .set(data)
      .where(eq(meeting.id, meetingId))

    return updated ?? null
  },

  async delete(meetingId) {
    const deleted = await db
      .delete(meeting)
      .where(eq(meeting.id, meetingId))
      .returning({ id: meeting.id })
    return deleted.length > 0
  },
}
