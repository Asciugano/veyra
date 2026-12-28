import type {
  MeetingPartecipant,
  MeetingPartecipantRoleType,
  MeetingPartecipantStatusType,
} from "@workspace/db-meetings"
import type { CreateMeetingPartecipantInput } from "@workspace/types"

export interface PartecipantService {
  getAllPartecipants(meetingId: string): Promise<MeetingPartecipant[]>
  getPartecipantById(
    meetingId: string,
    userId: string
  ): Promise<MeetingPartecipant | null>

  addPartecipant(
    meetingId: string,
    data: CreateMeetingPartecipantInput
  ): Promise<MeetingPartecipant | null>

  removePartecipant(meetingId: string, userId: string): Promise<boolean>

  updatePartecipantRole(
    meetingId: string,
    userId: string,
    role: MeetingPartecipantRoleType
  ): Promise<MeetingPartecipant | null>

  updatePartecipantStatus(
    meetingId: string,
    userId: string,
    status: MeetingPartecipantStatusType
  ): Promise<MeetingPartecipant | null>
}
