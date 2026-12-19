import type { NewMeeting, Meeting } from "@workspace/types"
import type { MeetingService as Service } from "../interfaces/meeting.service.interface.ts"
import type { MeetingRepository } from "../interfaces/meeting.repository.interface.ts"

export class MeetingService implements Service {
  private readonly repository: MeetingRepository

  constructor(repository: MeetingRepository) {
    this.repository = repository
  }

  async createMeeting(data: NewMeeting): Promise<Meeting | null> {
    return await this.repository.create(data)
  }
  async getAllMeetingForUser(userId: string): Promise<Meeting[]> {
    return await this.repository.findAllForUser(userId)
  }
  async getAllMeetings(): Promise<Meeting[]> {
    return await this.repository.findAll()
  }
  async getMeetingById(meetingId: string): Promise<Meeting | null> {
    return await this.repository.findById(meetingId)
  }
  async updateMeeting(
    meetingId: string,
    data: NewMeeting
  ): Promise<Meeting | null> {
    return await this.repository.update(meetingId, data)
  }
  async deleteMeeting(meetingId: string): Promise<boolean> {
    return await this.repository.delete(meetingId)
  }
}
