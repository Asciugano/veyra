import {
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core"

export const MeetingStatus = {
  SCHEDULED: "SCHEDULED",
  ACTIVE: "ACTIVE",
  ENDED: "ENDED",
  CANCELLED: "CANCELLED",
} as const

export type MeetingStatusType =
  (typeof MeetingStatus)[keyof typeof MeetingStatus]

export const meeting = pgTable("meeting", {
  id: uuid("id").defaultRandom().primaryKey(),

  title: varchar("title", { length: 255 }).notNull(),
  description: varchar("description", { length: 500 }),

  hostId: text("host_id").notNull(),

  roomName: varchar("room_name", { length: 255 }).notNull().unique(),

  status: text("status", {
    enum: Object.values(MeetingStatus) as [
      MeetingStatusType,
      ...MeetingStatusType[],
    ],
  }).default(MeetingStatus.SCHEDULED),

  scheduledAt: timestamp("scheduled_at", { withTimezone: true }),

  startedAt: timestamp("started_at", { withTimezone: true }),
  endedAt: timestamp("ended_at", { withTimezone: true }),

  maxPartecimants: integer("max_partecipants").notNull().default(100),

  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date()),
})
