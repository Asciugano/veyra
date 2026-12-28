import { db, meetingInvitation } from "@workspace/db-meetings"
import { MeetingInvitationStatus } from "@workspace/types"
import { and, eq, gt } from "drizzle-orm"
import { createHash, randomBytes } from "node:crypto"
import { type InvitationRepository as Repository } from "../interfaces/invitation.repository.interface.ts"

export const InvitationRepository: Repository = {
  async create(meetingId, userId, data) {
    const [created] = await db
      .insert(meetingInvitation)
      .values({
        ...data,
        ...(data.email !== undefined && {
          invitedEmail: data.email,
          tokenHash: createHash("sha256")
            .update(randomBytes(32).toString("hex"))
            .digest("hex"),
        }),
        ...(data.userId !== undefined && {
          invitedUserId: data.userId,
        }),
        invitedBy: userId,
        meetingId: meetingId,
      })
      .returning()

    return created ?? null
  },

  async getAllMeetingInvitation(meetingId) {
    return await db.query.meetingInvitation.findMany({
      where: (fields, operators) => operators.eq(fields.meetingId, meetingId),
    })
  },

  async getById(id) {
    return (
      (await db.query.meetingInvitation.findFirst({
        where: (fields, operators) => operators.eq(fields.id, id),
      })) ?? null
    )
  },

  async getByUser(userId) {
    return await db.query.meetingInvitation.findMany({
      where: (fields, operators) => operators.eq(fields.invitedUserId, userId),
    })
  },

  async update(id, data) {
    const [updated] = await db
      .update(meetingInvitation)
      .set({
        ...data,
      })
      .where(eq(meetingInvitation.id, id))
      .returning()

    return updated ?? null
  },

  async delete(id) {
    const deleted = await db
      .delete(meetingInvitation)
      .where(eq(meetingInvitation.id, id))
      .returning({ id: meetingInvitation.id })

    return deleted.length > 0
  },

  async accept(id) {
    const updated = await db
      .update(meetingInvitation)
      .set({
        status: MeetingInvitationStatus.ACCEPTED,
      })
      .where(
        and(
          eq(meetingInvitation.id, id),
          gt(meetingInvitation.expiresAt, new Date()),
          eq(meetingInvitation.status, MeetingInvitationStatus.PENDING)
        )
      )
      .returning({ id: meetingInvitation.id })

    return updated.length > 0
  },

  async decline(id) {
    const updated = await db
      .update(meetingInvitation)
      .set({
        status: MeetingInvitationStatus.DECLINED,
      })
      .where(
        and(
          eq(meetingInvitation.id, id),
          gt(meetingInvitation.expiresAt, new Date()),
          eq(meetingInvitation.status, MeetingInvitationStatus.PENDING)
        )
      )
      .returning({ id: meetingInvitation.id })

    return updated.length > 0
  },
}
