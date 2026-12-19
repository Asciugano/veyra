import type { Meeting, NewMeeting } from "@workspace/types"

export interface MeetingService {
  createMeeting(data: NewMeeting): Promise<Meeting | null>
  getAllMeetingForUser(userId: string): Promise<Meeting[]>
  getAllMeetings(): Promise<Meeting[]>
  getMeetingById(meetingId: string): Promise<Meeting | null>
  updateMeeting(meetingId: string, data: NewMeeting): Promise<Meeting | null>
  deleteMeeting(meetingId: string): Promise<boolean>
}
