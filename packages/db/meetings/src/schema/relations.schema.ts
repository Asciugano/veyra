import { relations } from "drizzle-orm"
import { meeting } from "./meeting.schema.ts"
import { meetingPartecipant } from "./partecipant.schema.ts"
import { meetingSetting } from "./settings.schema.ts"
import { meetingInvitation } from "./invitation.schema.ts"
import { meetingRecording } from "./recording.schema.ts"

export const mettingRelations = relations(meeting, ({ many, one }) => ({
  partecipants: many(meetingPartecipant),
  invitations: many(meetingInvitation),
  recording: many(meetingRecording),
  setting: one(meetingSetting),
}))

export const partecipantRelations = relations(
  meetingPartecipant,
  ({ one }) => ({
    meeting: one(meeting, {
      fields: [meetingPartecipant.meetingId],
      references: [meeting.id],
    }),
  })
)

export const invitationRelations = relations(meetingInvitation, ({ one }) => ({
  meeting: one(meeting, {
    fields: [meetingInvitation.meetingId],
    references: [meeting.id],
  }),
}))

export const settingRelations = relations(meetingSetting, ({ one }) => ({
  meeting: one(meeting, {
    fields: [meetingSetting.meetingId],
    references: [meeting.id],
  }),
}))

export const recordingRelations = relations(meetingRecording, ({ one }) => ({
  meeting: one(meeting, {
    fields: [meetingRecording.meetingId],
    references: [meeting.id],
  }),
}))
