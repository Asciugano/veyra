import { boolean, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core"
import { meeting } from "./meeting.schema.ts"

export const meetingSetting = pgTable("meeting_setting", {
  id: uuid("id").defaultRandom().primaryKey(),

  meetingId: uuid("meeting_id")
    .notNull()
    .unique()
    .references(() => meeting.id, { onDelete: "cascade" }),

  waitingRoomEnabled: boolean("wait_room_enabled").default(false),
  passwordProtection: text("password_protection"),
  allowScreenSharing: boolean("allow_screen_sharing").default(false),

  allowPartecipantAudio: boolean("allow_partecipant_audio").default(true),
  allowPartecipantVideo: boolean("allow_partecipant_video").default(true),

  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at")
    .defaultNow()
    .$onUpdate(() => /* @__PURE__ */ new Date())
    .notNull(),
})
