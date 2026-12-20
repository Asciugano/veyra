import type { Meeting, MeetingSetting } from "@workspace/db-meetings"

export type {
  Meeting,
  NewMeeting,
  MeetingInvitation,
  MeetingPartecipant,
  NewMeetingPartecipant,
  MeetingSetting,
  NewMeetingSetting,
  MeetingRecording,
  NewMeetingRecording,
  NewMeetingInvitation,
  MeetingInvitationStatusType,
  MeetingRecorgingStatusType,
  MeetingStatusType,
  MeetingPartecipantRoleType,
  MeetingPartecipantStatusType,
} from "@workspace/db-meetings"

export {
  MeetingInvitationStatus,
  MeetingRecorgingStatus,
  MeetingStatus,
  MeetingPartecipantRole,
  MeetingPartecipantStatus,
} from "@workspace/db-meetings"

export type MeetingSettingResponse = Omit<
  MeetingSetting,
  "passwordProtection"
> & {
  passwordProtected: boolean
}

export type MeetingResponse = {
  meeting: Meeting
  settings: MeetingSettingResponse | null
}
