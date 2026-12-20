import type {
  CreateMeetingInput,
  MeetingResponse,
  UpdateMeetingInput,
  Meeting,
} from "@workspace/types"

export interface MeetingRepository {
  create(data: CreateMeetingInput): Promise<MeetingResponse | null>
  findAllForUser(userId: string): Promise<MeetingResponse[]>
  findAll(): Promise<Meeting[]>
  findById(meetingId: string): Promise<MeetingResponse | null>
  update(
    meetindId: string,
    data: UpdateMeetingInput
  ): Promise<MeetingResponse | null>
  delete(meetingId: string): Promise<boolean>
}
