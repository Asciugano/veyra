import type {
  CreateMeetingPartecipantInput,
  MeetingPartecipant,
  MeetingPartecipantRoleType,
  MeetingPartecipantStatusType,
} from "@workspace/types"

export interface PartecipantRepository {
  getById(meetingId: string, userId: string): Promise<MeetingPartecipant | null>
  getAll(meetingId: string): Promise<MeetingPartecipant[]>
  add(
    meetingId: string,
    data: CreateMeetingPartecipantInput
  ): Promise<MeetingPartecipant | null>
  remove(meetingId: string, userId: string): Promise<boolean>

  updateRole(
    meetingId: string,
    userId: string,
    role: MeetingPartecipantRoleType
  ): Promise<MeetingPartecipant | null>

  updateStatus(
    meetingId: string,
    userId: string,
    status: MeetingPartecipantStatusType
  ): Promise<MeetingPartecipant | null>
}
