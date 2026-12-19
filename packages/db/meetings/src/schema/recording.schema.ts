import { pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { meeting } from "./meeting.schema.ts"

export const MeetingRecorgingStatus = {
  PROCESSING: "PROCESSING",
  READY: "READY",
  FAILED: "FAILED ",
  CANCELLED: "CANCELLED",
  DELETED: "DELETED",
} as const

export type MeetingRecorgingStatusType =
  (typeof MeetingRecorgingStatus)[keyof typeof MeetingRecorgingStatus]

export const meetingRecording = pgTable("meeting_recording", {
  id: uuid().defaultRandom().primaryKey(),
  meetingId: uuid("meeting_id")
    .notNull()
    .references(() => meeting.id, { onDelete: "set null" }),

  status: text("status", {
    enum: Object.values(MeetingRecorgingStatus) as [
      MeetingRecorgingStatusType,
      ...MeetingRecorgingStatusType[],
    ],
  })
    .notNull()
    .default(MeetingRecorgingStatus.PROCESSING),

  storageKey: text("storage_key"),

  startedAt: timestamp("started_at").notNull(),
  endedAt: timestamp("ended_at").notNull(),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})
