import { db, meetingPartecipant } from "@workspace/db-meetings"
import { and, eq } from "drizzle-orm"
import type { PartecipantRepository as Repository } from "../interfaces/partecipants.repository.interface.ts"

export const PartecipantsRepository: Repository = {
  async getAll(meetingId) {
    return await db.query.meetingPartecipant.findMany({
      where: (fields, operators) => operators.eq(fields.meetingId, meetingId),
    })
  },

  async getById(meetingId, userId) {
    return (
      (await db.query.meetingPartecipant.findFirst({
        where: (fields, operators) =>
          operators.and(
            operators.eq(fields.meetingId, meetingId),
            operators.eq(fields.userId, userId)
          ),
      })) ?? null
    )
  },

  async add(meetingId, data) {
    const [partecipant] = await db
      .insert(meetingPartecipant)
      .values({
        ...data,
        meetingId,
      })
      .returning()

    return partecipant ?? null
  },

  async remove(meetingId, userId) {
    const removed = await db
      .delete(meetingPartecipant)
      .where(
        and(
          eq(meetingPartecipant.meetingId, meetingId),
          eq(meetingPartecipant.userId, userId)
        )
      )
      .returning({ id: meetingPartecipant.id })

    return removed.length > 0
  },

  async updateRole(meetingId, userId, role) {
    const [updated] = await db
      .update(meetingPartecipant)
      .set({
        role,
      })
      .where(
        and(
          eq(meetingPartecipant.meetingId, meetingId),
          eq(meetingPartecipant.userId, userId)
        )
      )
      .returning()

    return updated ?? null
  },

  async updateStatus(meetingId, userId, status) {
    const [updated] = await db
      .update(meetingPartecipant)
      .set({
        status,
      })
      .where(
        and(
          eq(meetingPartecipant.meetingId, meetingId),
          eq(meetingPartecipant.userId, userId)
        )
      )
      .returning()

    return updated ?? null
  },
}
