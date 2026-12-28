import {
  check,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { meeting } from "./meeting.schema.ts"
import { sql } from "drizzle-orm"

export const MeetingInvitationStatus = {
  PENDING: "PENDING",
  ACCEPTED: "ACCEPTED",
  DECLINED: "DECLINED",
  EXPIRED: "EXPIRED",
  REVOKED: "REVOKED",
} as const

export type MeetingInvitationStatusType =
  (typeof MeetingInvitationStatus)[keyof typeof MeetingInvitationStatus]

export const meetingInvitation = pgTable(
  "meeting_invitation",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    meetingId: uuid("meeting_id")
      .notNull()
      .references(() => meeting.id, { onDelete: "cascade" }),

    invitedUserId: text("invited_user_id"),
    invitedEmail: text("invited_email"),

    invitedBy: text("invited_by").notNull(),
    tokenHash: text("token_hash"),

    status: text("status", {
      enum: Object.values(MeetingInvitationStatus) as [
        MeetingInvitationStatusType,
        ...MeetingInvitationStatusType[],
      ],
    })
      .notNull()
      .default(MeetingInvitationStatus.PENDING),

    expiresAt: timestamp("expires_at", { withTimezone: true })
      .notNull()
      .$default(
        () => /* @__PURE__ */ new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
      ),

    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("meeting_invitation_user_pending_unique")
      .on(table.meetingId, table.invitedUserId)
      .where(
        sql`${table.invitedUserId} IS NOT NULL AND ${table.status} = 'PENDING'`
      ),
    uniqueIndex("meeting_invitation_email_pending_unique")
      .on(table.meetingId, table.invitedEmail)
      .where(
        sql`${table.invitedEmail} IS NOT NULL AND ${table.status} = 'PENDING'`
      ),
    check(
      "meeting_invitation_recipient_check",
      sql`(
    (${table.invitedUserId} IS NOT NULL AND ${table.invitedEmail} IS NULL)
    OR
    (${table.invitedEmail} IS NOT NULL AND ${table.tokenHash} IS NOT NULL AND ${table.invitedUserId} IS NULL)
    )`
    ),
  ]
)
