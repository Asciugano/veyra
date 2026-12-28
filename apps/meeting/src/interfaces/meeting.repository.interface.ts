import {
  type CreateMeetingInput,
  type MeetingResponse,
  type UpdateMeetingInput,
  type Meeting,
  type GetMeetingsQuery,
  type MeetingsResponse,
} from "@workspace/types"

export interface MeetingRepository {
  create(data: CreateMeetingInput): Promise<MeetingResponse | null>
  findAllForUser(
    userId: string,
    query?: GetMeetingsQuery
  ): Promise<MeetingsResponse>
  findAll(): Promise<Meeting[]>
  findById(meetingId: string): Promise<MeetingResponse | null>
  update(
    meetindId: string,
    data: UpdateMeetingInput
  ): Promise<MeetingResponse | null>
  delete(meetingId: string): Promise<boolean>
}
