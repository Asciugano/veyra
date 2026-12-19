import type { InferInsertModel, InferSelectModel } from "drizzle-orm"
import type { meeting } from "./meeting.schema.ts"
import type { meetingInvitation } from "./invitation.schema.ts"
import type { meetingPartecipant } from "./partecipant.schema.ts"
import type { meetingSetting } from "./settings.schema.ts"
import type { meetingRecording } from "./recording.schema.ts"

export type Meeting = InferSelectModel<typeof meeting>
export type NewMeeting = InferInsertModel<typeof meeting>

export type MeetingInvitation = InferSelectModel<typeof meetingInvitation>
export type NewMeetingInvitation = InferInsertModel<typeof meetingInvitation>

export type MeetingPartecipant = InferSelectModel<typeof meetingPartecipant>
export type NewMeetingPartecipant = InferInsertModel<typeof meetingPartecipant>

export type MeetingSetting = InferSelectModel<typeof meetingSetting>
export type NewMeetingSetting = InferInsertModel<typeof meetingSetting>

export type MeetingRecording = InferSelectModel<typeof meetingRecording>
export type NewMeetingRecording = InferInsertModel<typeof meetingRecording>
