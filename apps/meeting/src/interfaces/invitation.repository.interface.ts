import type { MeetingInvitation } from "@workspace/db-meetings"
import type {
  CreateInvitationInput,
  UpdateInvitationInput,
} from "@workspace/types"

export interface InvitationRepository {
  create(
    meetingId: string,
    userId: string,
    data: CreateInvitationInput
  ): Promise<MeetingInvitation | null>

  getAllMeetingInvitation(meetingId: string): Promise<MeetingInvitation[]>
  getById(id: string): Promise<MeetingInvitation | null>
  getByUser(userId: string): Promise<MeetingInvitation[]>

  update(
    id: string,
    data: UpdateInvitationInput
  ): Promise<MeetingInvitation | null>

  delete(id: string): Promise<boolean>

  accept(id: string): Promise<boolean>
  decline(id: string): Promise<boolean>
}
