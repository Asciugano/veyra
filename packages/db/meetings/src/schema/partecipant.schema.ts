import { pgTable, text, timestamp, unique, uuid } from "drizzle-orm/pg-core"
import { meeting } from "./meeting.schema.ts"

export const MeetingPartecipantRole = {
  HOST: "HOST",
  CO_HOST: "CO_HOST",
  PARTECIPANT: "PARTECIPANT",
} as const

export type MeetingPartecipantRoleType =
  (typeof MeetingPartecipantRole)[keyof typeof MeetingPartecipantRole]

export const MeetingPartecipantStatus = {
  INVITED: "INVITED",
  WAITING: "WAITING",
  JOINED: "JOINED",
  LEFT: "LEFT",
  REMOVED: "REMOVED",
} as const

export type MeetingPartecipantStatusType =
  (typeof MeetingPartecipantStatus)[keyof typeof MeetingPartecipantStatus]

export const meetingPartecipant = pgTable(
  "meeting_partecipant",
  {
    id: uuid("id").defaultRandom().primaryKey(),

    meetingId: uuid("meeting_id")
      .notNull()
      .references(() => meeting.id, { onDelete: "cascade" }),

    userId: text("user_id").notNull(),

    role: text("role", {
      enum: Object.values(MeetingPartecipantRole) as [
        MeetingPartecipantRoleType,
        ...MeetingPartecipantRoleType[],
      ],
    })
      .notNull()
      .default(MeetingPartecipantRole.PARTECIPANT),

    status: text("status", {
      enum: Object.values(MeetingPartecipantStatus) as [
        MeetingPartecipantStatusType,
        ...MeetingPartecipantStatusType[],
      ],
    })
      .notNull()
      .default(MeetingPartecipantStatus.INVITED),

    joinedAt: timestamp("joined_at", { withTimezone: true }),

    leftAt: timestamp("left_at", { withTimezone: true }),

    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),

    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    unique("meeting_partecipant_unique").on(table.meetingId, table.userId),
  ]
)
