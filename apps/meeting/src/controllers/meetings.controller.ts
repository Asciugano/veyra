import type { Request, Response } from "express"
import { MeetingRepository } from "../repositories/meeting.repository.ts"
import { MeetingService } from "../services/meeting.service.ts"
import { createMeetingSchema, updateMeetingSchema } from "@workspace/types"

const service = new MeetingService(MeetingRepository)

export async function createMeeting(req: Request, res: Response) {
  const validation = createMeetingSchema.safeParse(req.body)

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid data",
      errors: validation.error.issues,
    })

  const { data } = validation

  if (!data.hostId) data.hostId = req.auth!.userId!

  const meeting = await service.createMeeting(data)

  if (!meeting)
    return res.status(404).json({
      message: "Unable to create the meeting",
    })

  return res.status(201).json(meeting)
}

export async function getMyMeetings(req: Request, res: Response) {
  const { userId } = req.auth!

  const meetings = await service.getAllMeetingForUser(userId!)

  return res.json(meetings)
}

export async function getMeetingById(
  req: Request<{ id: string }>,
  res: Response
) {
  const meeting = await service.getMeetingById(req.params.id)

  if (!meeting)
    return res.status(404).json({
      message: "Unable to find the requested meeting",
    })

  return res.json(meeting)
}

export async function deleteMeeting(
  req: Request<{ id: string }>,
  res: Response
) {
  if (!(await service.deleteMeeting(req.params.id)))
    return res.status(404).json({
      message: "Unable to delete this meeting",
    })

  return res.status(204).send()
}

export async function updateMeeting(
  req: Request<{ id: string }>,
  res: Response
) {
  const validation = updateMeetingSchema.safeParse(req.body)

  if (!validation.success)
    return res.status(400).json({
      message: "Invalid Data",
      errors: validation.error.issues,
    })

  const { data } = validation

  const meeting = await service.updateMeeting(req.params.id, data)
  if (!meeting)
    return res.status(404).json({
      message: "Unaable to update this meeting",
    })

  return res.json(meeting)
}

export async function getAllMeetings(req: Request, res: Response) {
  const meetings = await service.getAllMeetings()

  return res.json(meetings)
}
