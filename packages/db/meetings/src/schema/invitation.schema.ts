import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { meeting } from "./meeting.schema.ts"

export const MeetingInvitationStatus = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  DECLINED: "DECLINED",
  EXPIRED: "EXPIRED",
  REVOKED: "REVOKED",
} as const

export type MeetingInvitationStatusType =
  (typeof MeetingInvitationStatus)[keyof typeof MeetingInvitationStatus]

export const meetingInvitation = pgTable("meeting_invitation", {
  id: uuid("id").defaultRandom().primaryKey(),

  meetingId: uuid("meeting_id")
    .notNull()
    .references(() => meeting.id, { onDelete: "cascade" }),

  invitedUserId: text("invited_user_id").notNull(),
  invitedBy: text("invited_by").notNull(),

  status: text("status", {
    enum: Object.values(MeetingInvitationStatus) as [
      MeetingInvitationStatusType,
      ...MeetingInvitationStatusType[],
    ],
  })
    .notNull()
    .default(MeetingInvitationStatus.PENDING),

  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})
