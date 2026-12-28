import type {
  CreateMeetingInput,
  GetMeetingsQuery,
  Meeting,
  MeetingResponse,
  MeetingsResponse,
  UpdateMeetingInput,
} from "@workspace/types"
import type { MeetingRepository } from "../interfaces/meeting.repository.interface.ts"
import type { MeetingService as Service } from "../interfaces/meeting.service.interface.ts"
import { randomUUIDv7 } from "node:crypto"

export class MeetingService implements Service {
  private readonly repository: MeetingRepository

  constructor(repository: MeetingRepository) {
    this.repository = repository
  }

  private generateRoomName(): string {
    return `veyra-${randomUUIDv7()}`
  }

  async createMeeting(
    data: CreateMeetingInput
  ): Promise<MeetingResponse | null> {
    return await this.repository.create({
      ...data,
      roomName: data.roomName || this.generateRoomName(),
    })
  }
  async getAllMeetingForUser(
    userId: string,
    query?: GetMeetingsQuery
  ): Promise<MeetingsResponse> {
    return await this.repository.findAllForUser(userId, query)
  }
  async getAllMeetings(): Promise<Meeting[]> {
    return await this.repository.findAll()
  }
  async getMeetingById(meetingId: string): Promise<MeetingResponse | null> {
    return await this.repository.findById(meetingId)
  }
  async updateMeeting(
    meetingId: string,
    data: UpdateMeetingInput
  ): Promise<MeetingResponse | null> {
    return await this.repository.update(meetingId, data)
  }
  async deleteMeeting(meetingId: string): Promise<boolean> {
    return await this.repository.delete(meetingId)
  }
}
