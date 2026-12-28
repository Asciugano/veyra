import type { MeetingInvitation } from "@workspace/db-meetings"
import type {
  CreateInvitationInput,
  UpdateInvitationInput,
} from "@workspace/types"
import type { InvitationRepository } from "../interfaces/invitation.repository.interface.ts"
import type { InvitationService as Service } from "../interfaces/invitation.service.interface.ts"

export class InvitationService implements Service {
  private readonly repository: InvitationRepository

  constructor(repository: InvitationRepository) {
    this.repository = repository
  }

  async createInvitation(
    meetingId: string,
    userId: string,
    data: CreateInvitationInput
  ): Promise<MeetingInvitation | null> {
    return await this.repository.create(meetingId, userId, data)
  }

  async getAllMeetingInvitation(
    meetingId: string
  ): Promise<MeetingInvitation[]> {
    return await this.repository.getAllMeetingInvitation(meetingId)
  }

  async getInvitationById(id: string): Promise<MeetingInvitation | null> {
    return await this.repository.getById(id)
  }

  async getInvitationsByUser(userId: string): Promise<MeetingInvitation[]> {
    return await this.repository.getByUser(userId)
  }

  async updateInvitation(
    id: string,
    data: UpdateInvitationInput
  ): Promise<MeetingInvitation | null> {
    return await this.repository.update(id, data)
  }

  async deleteInvitation(id: string): Promise<boolean> {
    return await this.repository.delete(id)
  }

  async acceptInvitation(id: string): Promise<boolean> {
    return await this.repository.accept(id)
  }

  async declineInvitation(id: string): Promise<boolean> {
    return await this.repository.decline(id)
  }
}
