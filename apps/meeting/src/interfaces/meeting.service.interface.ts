import type {
  CreateMeetingInput,
  MeetingResponse,
  UpdateMeetingInput,
  Meeting,
  GetMeetingsQuery,
  MeetingsResponse,
} from "@workspace/types"

export interface MeetingService {
  createMeeting(data: CreateMeetingInput): Promise<MeetingResponse | null>
  getAllMeetingForUser(
    userId: string,
    query: GetMeetingsQuery
  ): Promise<MeetingsResponse>
  getAllMeetings(): Promise<Meeting[]>
  getMeetingById(meetingId: string): Promise<MeetingResponse | null>
  updateMeeting(
    meetingId: string,
    data: UpdateMeetingInput
  ): Promise<MeetingResponse | null>
  deleteMeeting(meetingId: string): Promise<boolean>
}
