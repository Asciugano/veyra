import type {
  MeetingPartecipant,
  MeetingPartecipantRoleType,
  MeetingPartecipantStatusType,
} from "@workspace/db-meetings"
import type { CreateMeetingPartecipantInput } from "@workspace/types"
import type { PartecipantRepository } from "../interfaces/partecipants.repository.interface.ts"
import type { PartecipantService as Service } from "../interfaces/partecipants.service.interface.ts"

export class PartecipantsService implements Service {
  private readonly repository: PartecipantRepository

  constructor(repository: PartecipantRepository) {
    this.repository = repository
  }

  async getAllPartecipants(meetingId: string): Promise<MeetingPartecipant[]> {
    return await this.repository.getAll(meetingId)
  }

  async getPartecipantById(
    meetingId: string,
    userId: string
  ): Promise<MeetingPartecipant | null> {
    return await this.repository.getById(meetingId, userId)
  }

  async addPartecipant(
    meetingId: string,
    data: CreateMeetingPartecipantInput
  ): Promise<MeetingPartecipant | null> {
    return await this.repository.add(meetingId, data)
  }

  async removePartecipant(meetingId: string, userId: string): Promise<boolean> {
    return await this.repository.remove(meetingId, userId)
  }

  async updatePartecipantRole(
    meetingId: string,
    userId: string,
    role: MeetingPartecipantRoleType
  ): Promise<MeetingPartecipant | null> {
    return this.repository.updateRole(meetingId, userId, role)
  }

  async updatePartecipantStatus(
    meetingId: string,
    userId: string,
    status: MeetingPartecipantStatusType
  ): Promise<MeetingPartecipant | null> {
    return this.repository.updateStatus(meetingId, userId, status)
  }
}
