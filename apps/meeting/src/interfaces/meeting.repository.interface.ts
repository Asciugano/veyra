import type { Meeting, NewMeeting } from "@workspace/types"

export interface MeetingRepository {
  create(data: NewMeeting): Promise<Meeting | null>
  findAllForUser(userId: string): Promise<Meeting[]>
  findAll(): Promise<Meeting[]>
  findById(meetingId: string): Promise<Meeting | null>
  update(meetindId: string, data: NewMeeting): Promise<Meeting | null>
  delete(meetingId: string): Promise<boolean>
}
