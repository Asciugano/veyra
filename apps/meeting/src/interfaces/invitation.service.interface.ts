import type { MeetingInvitation } from "@workspace/db-meetings"
import type {
  CreateInvitationInput,
  UpdateInvitationInput,
} from "@workspace/types"

export interface InvitationService {
  createInvitation(
    meetingId: string,
    userId: string,
    data: CreateInvitationInput
  ): Promise<MeetingInvitation | null>

  getAllMeetingInvitation(meetingId: string): Promise<MeetingInvitation[]>
  getInvitationById(id: string): Promise<MeetingInvitation | null>
  getInvitationsByUser(userId: string): Promise<MeetingInvitation[]>

  updateInvitation(
    id: string,
    data: UpdateInvitationInput
  ): Promise<MeetingInvitation | null>

  deleteInvitation(id: string): Promise<boolean>

  acceptInvitation(id: string): Promise<boolean>
  declineInvitation(id: string): Promise<boolean>
}
